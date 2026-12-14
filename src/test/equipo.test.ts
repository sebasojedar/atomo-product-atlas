import { describe, expect, it } from "vitest";
import { usuarioAutorizado } from "../lib/equipo.server";
describe("acceso individual del equipo", () => {
  it("permite solo el correo autorizado y confirmado", () => { expect(usuarioAutorizado({ email: "sojeda@atomopartners.com", email_confirmed_at: "2026-12-14" })).toBe(true); expect(usuarioAutorizado({ email: "SOJEDA@atomopartners.com", email_confirmed_at: "2026-12-14" })).toBe(true); });
  it("rechaza otro correo incluso del mismo dominio", () => { expect(usuarioAutorizado({ email: "otro@atomopartners.com", email_confirmed_at: "2026-12-14" })).toBe(false); });
  it("rechaza un correo sin confirmar y visitantes", () => { expect(usuarioAutorizado({ email: "sojeda@atomopartners.com", email_confirmed_at: undefined })).toBe(false); expect(usuarioAutorizado(null)).toBe(false); });
});
