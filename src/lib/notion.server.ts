import { z } from "zod";
import { buscarParecidos, type CatalogoResultado, type NuevoProducto, type Producto } from "./catalog";
import { mapearPagina, mapearOpciones, propiedadesNotion, validarOpciones } from "./notion-mapping";
const DATABASE_ID = "436eb369a1c8811b9786e55aa816eafa";
const DATA_SOURCE_ID = "436eb369-a1c8-813e-bc22-000b43cb3ca9";
const OPCIONES_VACIAS = { tipos: [], areas: [], tallas: [], estados: [] };

const listaSchema = z.object({ results: z.array(z.unknown()), has_more: z.boolean(), next_cursor: z.string().nullable() });
export async function notionRequest(path: string, body?: object): Promise<unknown> {
  // Only this database, its sole data source, and creation in that source are allowed.
  if (![ `/databases/${DATABASE_ID}`, `/data_sources/${DATA_SOURCE_ID}`, `/data_sources/${DATA_SOURCE_ID}/query`, "/pages" ].includes(path)) throw new Error("Destino de Notion no permitido.");
  if (path === "/pages" && (!body || (body as { parent?: { data_source_id?: string } }).parent?.data_source_id !== DATA_SOURCE_ID)) throw new Error("Destino de Notion no permitido.");
  const key = process.env["LOVABLE_API_KEY"];
  const connection = process.env["NOTION_API_KEY"];
  if (!key || !connection) throw new Error("La conexión con Notion no está disponible. Revisa la conexión autorizada.");
  const response = await fetch(`https://connector-gateway.lovable.dev/notion/v1${path}`, {
    method: body ? "POST" : "GET", headers: { Authorization: `Bearer ${key}`, "X-Connection-Api-Key": connection, "Notion-Version": "2025-09-03", "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error(`Notion [${response.status}]: ${detail}`);
    if (response.status === 401 || response.status === 403 || response.status === 404) throw new Error("Notion no permite acceder a la base indicada. Revisa que esté compartida con Sebastian's Notion.");
    throw new Error(`Notion no respondió correctamente (${response.status}). Pulsa Actualizar para intentarlo de nuevo.`);
  }
  return response.json();
}
async function opciones() { return mapearOpciones(await notionRequest(`/data_sources/${DATA_SOURCE_ID}`)); }
async function productos(): Promise<Producto[]> {
  const rows: Producto[] = [];
  let cursor: string | null = null;
  do {
    const page = listaSchema.parse(await notionRequest(`/data_sources/${DATA_SOURCE_ID}/query`, { page_size: 100, ...(cursor ? { start_cursor: cursor } : {}) }));
    rows.push(...page.results.map(mapearPagina));
    cursor = page.has_more ? page.next_cursor : null;
    if (page.has_more && !cursor) throw new Error("Notion devolvió una respuesta incompleta. Pulsa Actualizar.");
  } while (cursor);
  return rows;
}
function mensaje(error: unknown) {
  console.error("Fallo de catálogo Notion", error);
  return error instanceof Error && !["TimeoutError", "TypeError", "ZodError"].includes(error.name) ? error.message : "No se pudo conectar con Notion o su respuesta no es válida. Pulsa Actualizar para volver a intentarlo.";
}
export async function leerCatalogo(): Promise<CatalogoResultado> {

  try { return { productos: await productos(), opciones: await opciones(), error: null, acceso: true }; }
  catch (error) { return { productos: [], opciones: OPCIONES_VACIAS, error: mensaje(error), acceso: true }; }
}
export type RegistroResultado = { ok: true; producto: Producto } | { ok: false; error: string; parecidos: string[] };
export async function registrarProducto(p: NuevoProducto): Promise<RegistroResultado> {

  try {
    validarOpciones(p, await opciones());
    if (!p.confirmarParecidos) {
      const coincidencias = buscarParecidos(p.nombre, await productos());
      if (coincidencias.length) return { ok: false, error: "Ya existe un producto con nombre parecido:", parecidos: coincidencias.map((r) => r.nombre) };
    }
    const raw = await notionRequest("/pages", { parent: { type: "data_source_id", data_source_id: DATA_SOURCE_ID }, properties: propiedadesNotion(p) });
    return { ok: true, producto: mapearPagina(raw) };
  } catch (error) { return { ok: false, error: mensaje(error), parecidos: [] }; }
}
