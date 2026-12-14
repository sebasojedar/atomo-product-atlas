import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { ExternalLink, Plus, Search, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  AREAS, ESTADOS, SEED, TALLAS, TIPOS, buscarParecidos, cargarProductos, guardarProductos,
  type Area, type Estado, type Producto, type Talla, type Tipo,
} from "@/lib/catalog";

type Search = { q?: string; tipo?: string; area?: string };

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): Search => {
    const out: Search = {};
    if (typeof s["q"] === "string" && s["q"]) out.q = s["q"];
    if (typeof s["tipo"] === "string" && s["tipo"]) out.tipo = s["tipo"];
    if (typeof s["area"] === "string" && s["area"]) out.area = s["area"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Atomo · Catálogo de productos" },
      { name: "description", content: "Catálogo interno de productos de Atomo: skills, dashboards, agentes y más." },
      { property: "og:title", content: "Atomo · Catálogo de productos" },
      { property: "og:description", content: "Catálogo interno de productos de Atomo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

const ESTADO_CLASE: Record<Estado, string> = {
  Propuesto: "bg-estado-propuesto text-estado-propuesto-fg",
  "En desarrollo": "bg-estado-desarrollo text-estado-desarrollo-fg",
  "MVP entregado": "bg-estado-mvp text-estado-mvp-fg",
  Implementado: "bg-estado-implementado text-estado-implementado-fg",
};

function EstadoPill({ estado }: { estado: Estado }) {
  return (
    <span className={cn("inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium", ESTADO_CLASE[estado])}>
      {estado}
    </span>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1 text-sm transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-accent",
      )}
    >
      {children}
    </button>
  );
}

const selectCls = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";

function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [productos, setProductos] = useState<Producto[]>(SEED);
  const [listo, setListo] = useState(false);
  const [seleccion, setSeleccion] = useState<Producto | null>(null);
  const [formAbierto, setFormAbierto] = useState(false);

  useEffect(() => {
    setProductos(cargarProductos());
    setListo(true);
  }, []);
  useEffect(() => {
    if (listo) guardarProductos(productos);
  }, [productos, listo]);

  const setFiltro = (k: keyof Search, v: string | undefined) =>
    navigate({ to: ".", search: (prev) => { const n = { ...prev }; if (v) n[k] = v; else delete n[k]; return n; }, replace: true });

  const filtrados = useMemo(() => {
    const q = (search.q ?? "").toLowerCase();
    return productos.filter(
      (p) =>
        (!search.tipo || p.tipo === search.tipo) &&
        (!search.area || p.area === search.area) &&
        (!q || [p.nombre, p.descripcion, p.dueno, p.usuarios].some((t) => t.toLowerCase().includes(q))),
    );
  }, [productos, search]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 shrink-0 rounded-md bg-primary" aria-hidden />
            <h1 className="text-lg font-semibold tracking-tight">Atomo · Catálogo de productos</h1>
          </div>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1 sm:w-72">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                aria-label="Buscar productos"
                placeholder="Buscar productos…"
                className="pl-8"
                value={search.q ?? ""}
                onChange={(e) => setFiltro("q", e.target.value || undefined)}
              />
            </div>
            <Button onClick={() => setFormAbierto(true)} className="shrink-0">
              <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Registrar producto</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
        <section className="space-y-3">
          <FiltroFila label="Tipo" opciones={TIPOS} valor={search.tipo} onChange={(v) => setFiltro("tipo", v)} />
          <FiltroFila label="Área" opciones={AREAS} valor={search.area} onChange={(v) => setFiltro("area", v)} />
        </section>

        <p className="text-sm text-muted-foreground">{filtrados.length} de {productos.length} productos</p>

        {/* Escritorio */}
        <div className="hidden overflow-hidden rounded-lg border bg-card md:block">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                {["Nombre", "Tipo", "Área", "Talla", "Estado", "Dueño"].map((h) => (
                  <th key={h} className="px-4 py-2.5 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtrados.map((p) => (
                <tr key={p.id} onClick={() => setSeleccion(p)} className="cursor-pointer border-t hover:bg-accent">
                  <td className="px-4 py-3 font-medium">{p.nombre}</td>
                  <td className="px-4 py-3">{p.tipo}</td>
                  <td className="px-4 py-3">{p.area}</td>
                  <td className="px-4 py-3">{p.talla}</td>
                  <td className="px-4 py-3"><EstadoPill estado={p.estado} /></td>
                  <td className="px-4 py-3 text-muted-foreground">{p.dueno}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtrados.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">No hay productos con estos filtros.</p>}
        </div>

        {/* Celular */}
        <div className="space-y-2 md:hidden">
          {filtrados.map((p) => (
            <button key={p.id} onClick={() => setSeleccion(p)} className="w-full rounded-lg border bg-card p-3 text-left">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2">
                <span className="truncate font-medium">{p.nombre}</span>
                <EstadoPill estado={p.estado} />
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{p.tipo} · {p.area} · Talla {p.talla} · {p.dueno}</p>
            </button>
          ))}
          {filtrados.length === 0 && <p className="p-6 text-center text-sm text-muted-foreground">No hay productos con estos filtros.</p>}
        </div>
      </main>

      <Sheet open={seleccion !== null} onOpenChange={(o) => !o && setSeleccion(null)}>
        <SheetContent className="w-full sm:max-w-md">
          {seleccion && (
            <>
              <SheetHeader>
                <SheetTitle>{seleccion.nombre}</SheetTitle>
                <SheetDescription>{seleccion.tipo} · {seleccion.area}</SheetDescription>
              </SheetHeader>
              <div className="space-y-5 px-4">
                <div className="flex flex-wrap gap-2"><EstadoPill estado={seleccion.estado} /><span className="rounded-full border px-2.5 py-0.5 text-xs">Talla {seleccion.talla}</span></div>
                <Campo titulo="Descripción">{seleccion.descripcion || "Sin descripción."}</Campo>
                <Campo titulo="Usuarios">{seleccion.usuarios || "Sin usuarios registrados."}</Campo>
                <Campo titulo="Dueño">{seleccion.dueno}</Campo>
                {seleccion.enlace ? (
                  <Button asChild className="w-full">
                    <a href={seleccion.enlace} target="_blank" rel="noopener noreferrer">Abrir <ExternalLink className="h-4 w-4" /></a>
                  </Button>
                ) : (
                  <Button disabled className="w-full">Abrir · sin enlace</Button>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <FormularioRegistro
        abierto={formAbierto}
        onOpenChange={setFormAbierto}
        productos={productos}
        onGuardar={(p) => { setProductos((prev) => [...prev, p]); toast.success(`"${p.nombre}" registrado`); }}
      />
    </div>
  );
}

function Campo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{titulo}</h3>
      <p className="mt-1 text-sm">{children}</p>
    </div>
  );
}

function FiltroFila({ label, opciones, valor, onChange }: { label: string; opciones: readonly string[]; valor: string | undefined; onChange: (v: string | undefined) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-12 text-sm font-medium text-muted-foreground">{label}</span>
      <Chip active={!valor} onClick={() => onChange(undefined)}>Todos</Chip>
      {opciones.map((o) => (
        <Chip key={o} active={valor === o} onClick={() => onChange(valor === o ? undefined : o)}>{o}</Chip>
      ))}
    </div>
  );
}

const VACIO = { nombre: "", tipo: TIPOS[0] as Tipo, area: AREAS[0] as Area, talla: TALLAS[0] as Talla, estado: ESTADOS[0] as Estado, dueno: "", enlace: "", descripcion: "", usuarios: "" };

function FormularioRegistro({ abierto, onOpenChange, productos, onGuardar }: { abierto: boolean; onOpenChange: (o: boolean) => void; productos: Producto[]; onGuardar: (p: Producto) => void }) {
  const [f, setF] = useState(VACIO);
  const [parecidos, setParecidos] = useState<Producto[]>([]);
  const set = <K extends keyof typeof VACIO>(k: K, v: (typeof VACIO)[K]) => { setF((p) => ({ ...p, [k]: v })); if (k === "nombre") setParecidos([]); };

  const cerrar = (o: boolean) => { onOpenChange(o); if (!o) { setF(VACIO); setParecidos([]); } };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!f.nombre.trim() || !f.dueno.trim()) { toast.error("Nombre y dueño son obligatorios"); return; }
    if (parecidos.length === 0) {
      const p = buscarParecidos(f.nombre, productos);
      if (p.length > 0) { setParecidos(p); return; }
    }
    onGuardar({ ...f, nombre: f.nombre.trim(), dueno: f.dueno.trim(), enlace: f.enlace.trim(), id: crypto.randomUUID() });
    cerrar(false);
  };

  return (
    <Dialog open={abierto} onOpenChange={cerrar}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Registrar producto</DialogTitle>
          <DialogDescription>Agrega un producto nuevo al catálogo.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <div className="space-y-1.5"><Label htmlFor="nombre">Nombre</Label><Input id="nombre" value={f.nombre} onChange={(e) => set("nombre", e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <Sel id="tipo" label="Tipo" valor={f.tipo} opciones={TIPOS} onChange={(v) => set("tipo", v as Tipo)} />
            <Sel id="area" label="Área" valor={f.area} opciones={AREAS} onChange={(v) => set("area", v as Area)} />
            <Sel id="talla" label="Talla" valor={f.talla} opciones={TALLAS} onChange={(v) => set("talla", v as Talla)} />
            <Sel id="estado" label="Estado" valor={f.estado} opciones={ESTADOS} onChange={(v) => set("estado", v as Estado)} />
          </div>
          <div className="space-y-1.5"><Label htmlFor="dueno">Dueño</Label><Input id="dueno" value={f.dueno} onChange={(e) => set("dueno", e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="enlace">Enlace</Label><Input id="enlace" type="url" placeholder="https://…" value={f.enlace} onChange={(e) => set("enlace", e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="descripcion">Descripción</Label><Textarea id="descripcion" value={f.descripcion} onChange={(e) => set("descripcion", e.target.value)} /></div>
          <div className="space-y-1.5"><Label htmlFor="usuarios">Usuarios</Label><Input id="usuarios" placeholder="Quién lo usa" value={f.usuarios} onChange={(e) => set("usuarios", e.target.value)} /></div>

          {parecidos.length > 0 && (
            <div role="alert" className="flex gap-2 rounded-md border border-estado-desarrollo-fg/30 bg-estado-desarrollo p-3 text-sm text-estado-desarrollo-fg">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-medium">Ya existe un producto con nombre parecido:</p>
                <p>{parecidos.map((p) => p.nombre).join(", ")}</p>
                <p className="mt-1">Revisa antes de duplicarlo, o guarda de todos modos.</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => cerrar(false)}>Cancelar</Button>
            <Button type="submit">{parecidos.length > 0 ? "Guardar de todos modos" : "Guardar"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function Sel({ id, label, valor, opciones, onChange }: { id: string; label: string; valor: string; opciones: readonly string[]; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select id={id} className={selectCls} value={valor} onChange={(e) => onChange(e.target.value)}>
        {opciones.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}
