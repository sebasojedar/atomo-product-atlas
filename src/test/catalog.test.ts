import { describe, expect, it } from "vitest";
import { buscarParecidos, nombresParecidos } from "../lib/catalog";

describe("aviso de nombre parecido", () => {
  it("detecta mayúsculas, acentos y erratas", () => {
    expect(nombresParecidos("reembolso", "Reembolsos")).toBe(true);
    expect(nombresParecidos("Dashbord CFO", "Dashboard CFO")).toBe(true);
    expect(nombresParecidos("modelo de dátos", "Modelo de datos")).toBe(true);
  });
  it("no avisa con nombres distintos", () => {
    expect(buscarParecidos("Contratos legales", [{ id: "1", nombre: "Dashboard CFO", tipo: "Dashboard", area: "finanzas", talla: "M", estado: "Construcción", enlace: "", descripcion: "", usuarios: "" }])).toHaveLength(0);
  });
});
