import * as XLSX from "xlsx";

type Named = { id: string; name: string };
type Subarea = Named & { area_id: string };
type Profile = { id: string; name: string; email?: string | null };
export type VacancyImportRow = { row: number; position: string; area: string; payload?: Record<string, unknown>; error?: string };
const norm = (x: unknown) => String(x ?? "").trim().replace(/\s+/g, " ").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const normalizeSubarea = (value: unknown) => norm(value) === "housekeeping" ? "comfort & housekeeping" : norm(value);
const V_STATUS = ["activa", "cerrada", "pausada", "cancelada"].map(value => ({ value }));
const toIso = (v: any): string | null => {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v === "number") { const d = XLSX.SSF.parse_date_code(v); return d ? `${d.y}-${String(d.m).padStart(2, "0")}-${String(d.d).padStart(2, "0")}` : null; }
  const t = String(v).trim(); let m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); if (m) return `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
  m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`; return null;
};

export function parseVacancyImport(grid: unknown[][], areas: Named[], subareas: Subarea[], profiles: Profile[], createdBy: string | undefined): VacancyImportRow[] {
    const out = grid.slice(1).map((c, i) => ({ c, row: i + 2 })).filter(({ c }) => c.some(x => String(x).trim() !== "")).map(({ c, row }) => {
      const position = String(c[0]).trim(); if (!position) return { row, error: "Falta el cargo" };
      let area_id: string | null = null, subarea_id: string | null = null;
      if (String(c[1]).trim()) { const a = areas.find(a => norm(a.name) === norm(c[1])); if (!a) return { row, error: `Área no encontrada: ${c[1]}` }; area_id = a.id; }
      if (String(c[2]).trim()) { const sa = subareas.find(x => norm(x.name) === normalizeSubarea(c[2]) && (!area_id || x.area_id === area_id)); if (!sa) return { row, error: `Subárea no encontrada: ${c[2]}` }; subarea_id = sa.id; area_id = area_id ?? sa.area_id; }
      const tipo = norm(c[4]) || "nueva"; if (!["nueva", "reemplazo"].includes(tipo)) return { row, error: "Tipo inválido" };
      const opening = toIso(c[5]) ?? new Date().toISOString().slice(0, 10);
      let requesting_leader_id: string | null = null;
      if (String(c[6]).trim()) { const pr = profiles.find(p => norm(p.email) === norm(c[6]) || norm(p.name) === norm(c[6])); if (!pr) return { row, error: `Líder no encontrado: ${c[6]}` }; requesting_leader_id = pr.id; }
      const status = norm(c[8]) || "activa"; if (!V_STATUS.some(o => o.value === status)) return { row, error: "Estado inválido" };
      const closing = toIso(c[9]); if (status === "cerrada" && !closing) return { row, error: "Vacante cerrada sin fecha de cierre" };
      return { row, payload: { position, area_id, subarea_id, city: String(c[3]).trim() || null, vacancy_type: tipo, opening_date: opening, requesting_leader_id, positions_required: Math.max(1, Number(c[7]) || 1), status, closing_date: closing, created_by: createdBy } };
    }).map(result => ({ ...result, position: String(grid[result.row - 1][0]).trim(), area: String(grid[result.row - 1][1]).trim() }));
    return out;
}
