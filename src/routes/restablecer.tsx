import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/restablecer")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Nueva contraseña · Atomo" },
      { name: "description", content: "Crea una contraseña nueva para el catálogo privado del equipo Atomo." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Restablecer,
});

function Restablecer() {
  const navigate = Route.useNavigate();
  // El enlace del correo abre una sesión de recuperación; sin ella no se puede cambiar la contraseña.
  const [estado, setEstado] = useState<"comprobando" | "lista" | "invalido">("comprobando");
  const [password, setPassword] = useState("");
  const [repetida, setRepetida] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (activo) setEstado(data.session ? "lista" : "invalido");
    });
    return () => {
      activo = false;
    };
  }, []);

  const guardar = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      await navigate({ to: "/catalogo", replace: true });
    },
    onError: () => setError("No se pudo guardar la contraseña. Pide un enlace nuevo e inténtalo otra vez."),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (password !== repetida) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    setError("");
    guardar.mutate();
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <section className="w-full max-w-sm space-y-5 rounded-lg border bg-card p-6">
        <h1 className="text-lg font-semibold">Nueva contraseña</h1>
        {estado === "comprobando" && <p className="text-sm text-muted-foreground">Comprobando el enlace…</p>}
        {estado === "invalido" && (
          <>
            <p role="alert" className="text-sm text-destructive">
              El enlace no es válido o ya venció. Pide uno nuevo desde la pantalla de acceso.
            </p>
            <Button asChild variant="outline" className="w-full">
              <Link to="/auth">Volver al acceso</Link>
            </Button>
          </>
        )}
        {estado === "lista" && (
          <form className="space-y-4" onSubmit={submit}>
            <div className="space-y-2">
              <Label htmlFor="password">Contraseña nueva</Label>
              <Input id="password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} disabled={guardar.isPending} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="repetida">Repite la contraseña</Label>
              <Input id="repetida" type="password" autoComplete="new-password" minLength={8} required value={repetida} onChange={(e) => setRepetida(e.target.value)} disabled={guardar.isPending} />
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <Button className="w-full" disabled={guardar.isPending}>
              {guardar.isPending ? "Guardando…" : "Guardar contraseña"}
            </Button>
          </form>
        )}
      </section>
    </main>
  );
}
