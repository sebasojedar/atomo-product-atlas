import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
export const Route = createFileRoute("/auth")({ head: () => ({ meta: [{ title: "Acceso del equipo · Atomo" }, { name: "description", content: "Inicia sesión para acceder al catálogo privado del equipo Atomo." }, { property: "og:title", content: "Acceso del equipo · Atomo" }, { property: "og:description", content: "Catálogo privado del equipo Atomo." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }), component: Auth });
function Auth() {
  const navigate = Route.useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [registro, setRegistro] = useState(false);
  const [recuperar, setRecuperar] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  useEffect(() => { void supabase.auth.getSession().then(({ data }) => { if (data.session) void navigate({ to: "/catalogo", replace: true }); }); }, [navigate]);
  const correo = useMutation({ mutationFn: async () => {
    setError(""); setMensaje("");
    if (recuperar) {
      // Mismo mensaje exista o no la cuenta, para no revelar qué correos están registrados.
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/restablecer" }); if (error) throw error;
      setMensaje("Si el correo tiene una cuenta, recibirás un enlace para crear una contraseña nueva. Revisa también la carpeta de spam."); return;
    }
    if (registro) { const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/auth" } }); if (error) throw error; if (!data.session) { setMensaje("Revisa tu correo y confirma tu cuenta antes de entrar. Crear una cuenta no concede acceso al catálogo."); return; } }
    else { const { error } = await supabase.auth.signInWithPassword({ email, password }); if (error) throw error; }
    await navigate({ to: "/catalogo", replace: true });
  }, onError: () => setError(recuperar ? "No se pudo enviar el enlace. Espera un minuto y vuelve a intentarlo." : registro ? "No se pudo crear la cuenta. Revisa el correo y usa una contraseña de al menos 8 caracteres." : "No se pudo iniciar sesión. Revisa tus datos y confirma tu correo si aún no lo has hecho.") });
  const social = useMutation({ mutationFn: async (provider: "google" | "lovable") => { setError(""); const r = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin + "/auth" }); if (r.error) throw r.error; if (!r.redirected) await navigate({ to: "/catalogo", replace: true }); }, onError: () => setError("No se pudo iniciar sesión. Inténtalo nuevamente.") });
  const pendiente = correo.isPending || social.isPending;
  return <main className="flex min-h-screen items-center justify-center bg-background p-4"><section className="w-full max-w-sm space-y-5 rounded-lg border bg-card p-6"><h1 className="text-lg font-semibold">Atomo · Catálogo de productos</h1><p className="text-sm text-muted-foreground">Acceso privado con cuentas individuales. Solo las cuentas autorizadas pueden consultar y registrar productos.</p><div className="space-y-2"><Button type="button" variant="outline" className="google-sign-in w-full h-10" disabled={pendiente} onClick={() => social.mutate("google")}><GoogleMark />Continuar con Google</Button><Button type="button" variant="outline" className="w-full h-10" disabled={pendiente} onClick={() => social.mutate("lovable")}><LovableMark className="h-[18px] w-[18px]" />Continuar con Lovable</Button></div><p className="text-center text-xs text-muted-foreground">{recuperar ? "Escribe tu correo y te enviamos un enlace" : "O usa tu correo y contraseña"}</p><form className="space-y-4" onSubmit={(e) => { e.preventDefault(); correo.mutate(); }}><div className="space-y-2"><Label htmlFor="email">Correo electrónico</Label><Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} disabled={pendiente} /></div>{!recuperar && <div className="space-y-2"><Label htmlFor="password">Contraseña</Label><Input id="password" type="password" autoComplete={registro ? "new-password" : "current-password"} minLength={registro ? 8 : 1} required value={password} onChange={(e) => setPassword(e.target.value)} disabled={pendiente} /></div>}{error && <p role="alert" className="text-sm text-destructive">{error}</p>}{mensaje && <p role="status" className="text-sm text-muted-foreground">{mensaje}</p>}<Button className="w-full" disabled={pendiente}>{pendiente ? "Comprobando…" : recuperar ? "Enviar enlace" : registro ? "Crear cuenta" : "Iniciar sesión"}</Button></form>{!registro && <Button type="button" variant="link" className="h-auto w-full p-0 text-sm" disabled={pendiente} onClick={() => { setRecuperar(!recuperar); setError(""); setMensaje(""); }}>{recuperar ? "Volver a iniciar sesión" : "¿Olvidaste tu contraseña?"}</Button>}{!recuperar && <Button type="button" variant="ghost" className="w-full" disabled={pendiente} onClick={() => { setRegistro(!registro); setError(""); setMensaje(""); }}>{registro ? "Ya tengo cuenta" : "Crear una cuenta con correo"}</Button>}</section></main>;
}
function GoogleMark() { return <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-[18px] w-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>; }
