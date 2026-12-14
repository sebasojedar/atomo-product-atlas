import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { productoInput } from "./catalog";
import { autorizarEquipo } from "./equipo.server";
import { leerCatalogo, registrarProducto } from "./notion.server";
export const obtenerCatalogo = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  setResponseHeader("Cache-Control", "private, no-store");
  if (!await autorizarEquipo(context.supabase)) return { productos: [], opciones: { tipos: [], areas: [], tallas: [], estados: [] }, error: "Tu cuenta no está autorizada para este catálogo. Solicita acceso al responsable del equipo.", acceso: false };
  return leerCatalogo();
});
export const crearProducto = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => productoInput.parse(data)).handler(async ({ data, context }) => {
  setResponseHeader("Cache-Control", "private, no-store");
  if (!await autorizarEquipo(context.supabase)) return { ok: false as const, error: "Tu cuenta no está autorizada para registrar productos.", parecidos: [] };
  return registrarProducto(data);
});
