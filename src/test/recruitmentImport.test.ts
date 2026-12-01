import { describe, expect, it } from "vitest";
import { parseVacancyImport } from "@/lib/recruitmentImport";

const areas = [{ id: "operations", name: "Operaciones" }, { id: "food", name: "Alimentos y Bebidas" }, { id: "tech", name: "Tecnología" }];
const subareas = [{ id: "hk", name: "Comfort & Housekeeping", area_id: "operations" }, { id: "kitchen", name: "Cocina", area_id: "food" }, { id: "tech-sub", name: "Tecnología", area_id: "tech" }];
const parse = (row: unknown[]) => parseVacancyImport([[], row], areas, subareas, [], "creator")[0];

describe("vacancy Excel import", () => {
  it("recognizes the filled template area despite whitespace", () => {
    const result = parse(["Steward", " Alimentos  y Bebidas ", "Cocina", "Cartagena", "Reemplazo", "", "", 1, "Pausada", ""]);
    expect(result.error).toBeUndefined();
    expect(result.payload?.area_id).toBe("food");
    expect(result.payload?.positions_required).toBe(1);
  });
  it("matches Housekeeping to its registered subarea", () => {
    const result = parse(["Auxiliar de Comfort", "Operaciones", "Housekeeping", "Cartagena", "Reemplazo", "", "", 3, "Pausada", ""]);
    expect(result.payload?.subarea_id).toBe("hk");
    expect(result.payload?.area_id).toBe("operations");
    expect(result.payload?.positions_required).toBe(3);
  });
  it("does not silently move Technology to a different area", () => {
    const result = parse(["Analista de Desarrollo de Software", "Operaciones", "Tecnologia "]);
    expect(result.payload).toBeUndefined();
    expect(result.error).toContain("Subárea no encontrada");
    expect(result.position).toBe("Analista de Desarrollo de Software");
    expect(result.area).toBe("Operaciones");
  });
  it("preserves the native Excel opening date", () => {
    const result = parse(["Steward", "Alimentos y Bebidas", "Cocina", "Cartagena", "Reemplazo", 46350, "", 1, "Activa", ""]);
    expect(result.payload?.opening_date).toBe("2026-11-24");
  });
});