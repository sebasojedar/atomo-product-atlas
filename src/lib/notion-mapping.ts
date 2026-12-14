import { mostrarTipo, tipoNotion, type Producto, type OpcionesCatalogo, type NuevoProducto } from "./catalog";
import { z } from "zod";
const texto = z.array(z.object({ plain_text: z.string().optional(), text: z.object({ content: z.string() }).optional() }));
const propiedad = z.object({
  title: texto.optional(), rich_text: texto.optional(), url: z.string().nullable().optional(),
  select: z.object({ name: z.string() }).nullable().optional(),
});
export const paginaSchema = z.object({ id: z.string(), properties: z.record(z.string(), propiedad) });
const esquema = z.object({ properties: z.record(z.string(), z.object({ type: z.string(), select: z.object({ options: z.array(z.object({ name: z.string() })) }).optional() })) });
export function mapearPagina(raw: unknown): Producto {
  const p = paginaSchema.parse(raw);
  const t = (k: string) => (p.properties[k]?.title ?? p.properties[k]?.rich_text ?? []).map((s) => s.plain_text ?? s.text?.content ?? "").join("");
  const seleccion = (k: string) => p.properties[k]?.select?.name ?? "";
  return { id: p.id, nombre: t("nombre_producto"), tipo: mostrarTipo(seleccion("Tipo_producto")), area: seleccion("funcion"), talla: seleccion("tamano"), estado: seleccion("estado"), descripcion: t("descripcion"), usuarios: t("usuarios_finales"), enlace: p.properties["link_artefacto"]?.url ?? "" };
}
export function mapearOpciones(raw: unknown): OpcionesCatalogo {
  const { properties } = esquema.parse(raw);
  for (const [nombre, tipo] of Object.entries({ nombre_producto: "title", Tipo_producto: "select", funcion: "select", tamano: "select", estado: "select", descripcion: "rich_text", usuarios_finales: "rich_text", link_artefacto: "url" })) {
    if (properties[nombre]?.type !== tipo) throw new Error(`La columna ${nombre} no tiene el tipo esperado.`);
  }
  const opts = (k: string) => properties[k]?.select?.options.map((o) => o.name) ?? [];
  return { tipos: opts("Tipo_producto").map(mostrarTipo), areas: opts("funcion"), tallas: opts("tamano"), estados: opts("estado") };
}
export function validarOpciones(p: NuevoProducto, o: OpcionesCatalogo) {
  for (const [valor, opciones] of [[p.tipo, o.tipos], [p.area, o.areas], [p.talla, o.tallas], [p.estado, o.estados]] as const) {
    if (valor && !opciones.includes(valor)) throw new Error("Una opción ya no existe en Notion. Actualiza el catálogo y vuelve a intentarlo.");
  }
}
export function propiedadesNotion(p: NuevoProducto) {
  const rich = (s: string) => s ? [{ type: "text", text: { content: s } }] : [];
  const select = (s: string) => ({ select: s ? { name: s } : null });
  return {
    nombre_producto: { title: rich(p.nombre.trim()) }, Tipo_producto: select(tipoNotion(p.tipo)), funcion: select(p.area), tamano: select(p.talla), estado: select(p.estado),
    descripcion: { rich_text: rich(p.descripcion) }, usuarios_finales: { rich_text: rich(p.usuarios) }, link_artefacto: { url: p.enlace || null },
  };
}
