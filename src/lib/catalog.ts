import { z } from "zod";

export type Tipo = string;
export type Area = string;
export type Talla = string;
export type Estado = string;
export interface Producto {
  id: string;
  nombre: string;
  tipo: Tipo;
  area: Area;
  talla: Talla;
  estado: Estado;
  enlace: string;
  descripcion: string;
  usuarios: string;
}
export interface OpcionesCatalogo { tipos: string[]; areas: string[]; tallas: string[]; estados: string[] }
export type CatalogoResultado = { productos: Producto[]; opciones: OpcionesCatalogo; error: string | null; acceso: boolean };
export const productoInput = z.object({
  nombre: z.string().trim().min(1).max(2000), tipo: z.string().max(100),
  area: z.string().max(100), talla: z.string().max(100), estado: z.string().max(100),
  enlace: z.union([z.literal(""), z.url().refine((s) => /^https?:\/\//i.test(s), "Usa un enlace http o https")]),
  descripcion: z.string().max(2000), usuarios: z.string().max(2000),
  confirmarParecidos: z.boolean().default(false),
});
export type NuevoProducto = z.input<typeof productoInput>;
export const mostrarTipo = (tipo: string) => tipo === "Datos" ? "Base de datos" : tipo;
export const tipoNotion = (tipo: string) => tipo === "Base de datos" ? "Datos" : tipo;

export function normalizar(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function levenshtein(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0] ?? 0;
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j] ?? 0;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      prev[j] = Math.min((prev[j] ?? 0) + 1, (prev[j - 1] ?? 0) + 1, diag + cost);
      diag = tmp;
    }
  }
  return prev[b.length] ?? 0;
}

/** Dos nombres son parecidos si coinciden, uno contiene al otro, o difieren en ≤25% de caracteres. */
export function nombresParecidos(a: string, b: string): boolean {
  const x = normalizar(a);
  const y = normalizar(b);
  if (!x || !y) return false;
  if (x === y) return true;
  if (Math.min(x.length, y.length) >= 3 && (x.includes(y) || y.includes(x))) return true;
  return levenshtein(x, y) / Math.max(x.length, y.length) <= 0.25;
}

export function buscarParecidos(nombre: string, list: Producto[]): Producto[] {
  return list.filter((p) => nombresParecidos(nombre, p.nombre));
}
