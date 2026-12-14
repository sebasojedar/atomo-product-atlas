import type { SupabaseClient, User } from "@supabase/supabase-js";
const CORREOS_AUTORIZADOS = new Set(["sojeda@atomopartners.com"]);
export function usuarioAutorizado(user: Pick<User, "email" | "email_confirmed_at"> | null) {
  return !!user?.email_confirmed_at && !!user.email && CORREOS_AUTORIZADOS.has(user.email.trim().toLowerCase());
}
export async function autorizarEquipo(client: SupabaseClient) {
  const { data, error } = await client.auth.getUser();
  return !error && usuarioAutorizado(data.user);
}
