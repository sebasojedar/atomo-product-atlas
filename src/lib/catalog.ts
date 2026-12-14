export const TIPOS = ["Skill", "Dashboard", "Plantilla", "Herramienta", "Base de datos", "Agente"] as const;
export const AREAS = ["Finanzas", "Legal", "AI", "Investor Relations", "Branding", "Talento", "Inversión"] as const;
export const TALLAS = ["S", "M", "L", "XL"] as const;
export const ESTADOS = ["Propuesto", "En desarrollo", "MVP entregado", "Implementado"] as const;

export type Tipo = (typeof TIPOS)[number];
export type Area = (typeof AREAS)[number];
export type Talla = (typeof TALLAS)[number];
export type Estado = (typeof ESTADOS)[number];

export interface Producto {
  id: string;
  nombre: string;
  tipo: Tipo;
  area: Area;
  talla: Talla;
  estado: Estado;
  dueno: string;
  enlace: string;
  descripcion: string;
  usuarios: string;
}

export const SEED: Producto[] = [
  { id: "seed-1", nombre: "Reembolsos", tipo: "Skill", area: "Finanzas", talla: "S", estado: "Implementado", dueno: "Finanzas", enlace: "https://claude.ai/customize/skills/id/plugin_01FWAQeymp7KtYpJMN7eMpBp", descripcion: "Registra un gasto a partir de la foto del recibo.", usuarios: "" },
  { id: "seed-2", nombre: "Dashboard CFO", tipo: "Dashboard", area: "Finanzas", talla: "M", estado: "En desarrollo", dueno: "Finanzas", enlace: "", descripcion: "Monitoreo de caja.", usuarios: "" },
  { id: "seed-3", nombre: "CRM", tipo: "Herramienta", area: "Investor Relations", talla: "M", estado: "En desarrollo", dueno: "Investor Relations", enlace: "", descripcion: "CRM de inversionistas.", usuarios: "" },
  { id: "seed-4", nombre: "Agente pre-DD", tipo: "Agente", area: "Inversión", talla: "XL", estado: "MVP entregado", dueno: "Inversión", enlace: "", descripcion: "Perfila targets y genera memos y valoración.", usuarios: "" },
  { id: "seed-5", nombre: "Modelo de datos", tipo: "Base de datos", area: "AI", talla: "XL", estado: "Implementado", dueno: "AI", enlace: "", descripcion: "98 entidades en Notion.", usuarios: "" },
];

const KEY = "atomo-catalogo-v1";

export function cargarProductos(): Producto[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return SEED;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Producto[]) : SEED;
  } catch {
    return SEED;
  }
}

export function guardarProductos(list: Producto[]) {
  window.localStorage.setItem(KEY, JSON.stringify(list));
}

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
