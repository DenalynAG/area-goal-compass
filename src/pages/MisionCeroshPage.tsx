import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAreas, useSubareas, useMemberships } from "@/hooks/useSupabaseData";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Sparkles, ShieldAlert, HeartPulse, Trash2, Paperclip, FileCheck2, Loader2, Check, X, BarChart3, Pencil, RefreshCw, Download } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, Legend } from "recharts";
import misionLogo from "@/assets/mision-cerosh-logo.png.asset.json";

type ReportType = "orden_aseo" | "accion_preventiva" | "accidente_trabajo";

interface Report {
  id: string;
  report_type: ReportType;
  area_id: string;
  subarea_id: string | null;
  report_date: string;
  count: number;
  notes: string | null;
  created_by: string | null;
  completed?: boolean | null;
  evidence_url?: string | null;
  evidence_status?: string | null;
  rejection_reason?: string | null;
}

const REPORT_META: Record<ReportType, { label: string; short: string; icon: any; color: string }> = {
  orden_aseo: { label: "Reporte de Orden y Aseo", short: "Orden y Aseo", icon: Sparkles, color: "bg-emerald-500" },
  accion_preventiva: { label: "Reporte de Acción Preventiva", short: "Acción Preventiva", icon: ShieldAlert, color: "bg-amber-500" },
  accidente_trabajo: { label: "Reporte de Accidentes de Trabajo", short: "Accidentes de Trabajo", icon: HeartPulse, color: "bg-rose-500" },
};

const MONTH_NAMES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DAY_NAMES = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];

const isImagePath = (p: string) => /\.(png|jpe?g|gif|webp|bmp|heic)$/i.test(p);

async function signedUrlFor(path: string, seconds = 60) {
  const { data } = await supabase.storage.from("evidencias").createSignedUrl(path, seconds);
  return data?.signedUrl ?? null;
}

async function downloadEvidence(path: string) {
  const { data, error } = await supabase.storage.from("evidencias").download(path);
  if (error || !data) { toast.error("No se pudo descargar la evidencia"); return; }
  const url = URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = path.split("/").pop() || "evidencia";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function EvidencePreview({ path, className = "" }: { path: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    if (isImagePath(path)) signedUrlFor(path).then((u) => { if (active) setUrl(u); });
    return () => { active = false; };
  }, [path]);
  if (!isImagePath(path)) {
    return (
      <div className={`flex items-center justify-center rounded border bg-muted/40 text-muted-foreground ${className}`}>
        <FileCheck2 className="w-5 h-5" />
      </div>
    );
  }
  if (!url) return <div className={`rounded border bg-muted/40 animate-pulse ${className}`} />;
  return <img src={url} alt="Vista previa de la evidencia" loading="lazy" className={`rounded border object-cover ${className}`} />;
}

function useReports(reportType: ReportType, year: number, month: number) {
  const start = `${year}-${String(month + 1).padStart(2, "0")}-01`;
  const endDate = new Date(year, month + 1, 1);
  const end = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, "0")}-01`;
  return useQuery({
    queryKey: ["mision_cerosh_reports", reportType, year, month],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mision_cerosh_reports" as any)
        .select("*")
        .eq("report_type", reportType)
        .gte("report_date", start)
        .lt("report_date", end)
        .order("report_date", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as Report[];
    },
  });
}

function useYearReports(reportType: ReportType, year: number) {
  const start = `${year}-01-01`;
  const end = `${year + 1}-01-01`;
  return useQuery({
    queryKey: ["mision_cerosh_reports_year", reportType, year],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("mision_cerosh_reports" as any)
        .select("report_type, area_id, subarea_id, report_date, completed, evidence_status")
        .eq("report_type", reportType)
        .gte("report_date", start)
        .lt("report_date", end);
      if (error) throw error;
      return (data ?? []) as unknown as Report[];
    },
  });
}

const AREA_KEY_TO_NAME: Record<string, string> = {
  ayb: "Alimentos y Bebidas",
  comercial: "Comercial",
  compras: "Compras",
  contraloria: "Contraloría",
  mercadeo: "Mercadeo",
  operaciones: "Operaciones",
  tecnologia: "Tecnología",
  rrhh: "Recursos Humanos",
};

function ReportSection({ reportType, year, month, restrictAreaId }: { reportType: ReportType; year: number; month: number; restrictAreaId?: string | null }) {
  const { user, isSuperAdmin, profile, hasRole } = useAuth();
  const canManage = isSuperAdmin || Boolean((profile as any)?.mision_cerosh_admin);
  const ANDRES_ID = "d6dc750a-4192-46b8-b92f-e297a13f361e";
  // Solo líderes y gestores adjuntan soportes; los colaboradores solo consultan.
  const canAttach =
    isSuperAdmin || hasRole("admin_area") || hasRole("gestor_area") || hasRole("lider_subarea");
  const canManageRecords =
    isSuperAdmin || hasRole("admin_area") || user?.id === ANDRES_ID;
  const meta = REPORT_META[reportType];
  const qc = useQueryClient();
  const { data: allAreas = [] } = useAreas();
  const areas = useMemo(
    () => (restrictAreaId ? allAreas.filter((a) => a.id === restrictAreaId) : allAreas),
    [allAreas, restrictAreaId],
  );
  const { data: subareas = [] } = useSubareas();
  const { data: reports = [], isLoading } = useReports(reportType, year, month);
  const { data: yearReports = [] } = useYearReports(reportType, year);

  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Calendar (cumplimiento + evidencia) state
  const [calArea, setCalArea] = useState<string>("");
  const [calSubarea, setCalSubarea] = useState<string>("__none__");
  const [uploadingDay, setUploadingDay] = useState<number | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionNote, setRejectionNote] = useState("");
  const [editDay, setEditDay] = useState<number | null>(null);
  const [editCount, setEditCount] = useState("1");
  const [editNotes, setEditNotes] = useState("");
  const [editCompleted, setEditCompleted] = useState(true);
  const [editRecord, setEditRecord] = useState<any | null>(null);
  const [recCount, setRecCount] = useState("1");
  const [recNotes, setRecNotes] = useState("");
  const [savingRecord, setSavingRecord] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; label: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  // Attach evidence modal state
  const [attachDay, setAttachDay] = useState<number | null>(null);
  const [attachFile, setAttachFile] = useState<File | null>(null);
  const [attachNotes, setAttachNotes] = useState("");
  const [attachError, setAttachError] = useState<string | null>(null);

  const MAX_FILE_MB = 10;
  const openAttach = (dayIdx: number) => {
    setAttachDay(dayIdx);
    setAttachFile(null);
    setAttachNotes(calDays[dayIdx]?.notes ?? "");
    setAttachError(null);
  };
  const validateFile = (f: File | null): string | null => {
    if (!f) return "Debes seleccionar un archivo (imagen o PDF).";
    const okType = f.type.startsWith("image/") || f.type === "application/pdf";
    if (!okType) return "Formato no válido. Solo se permiten imágenes o PDF.";
    if (f.size > MAX_FILE_MB * 1024 * 1024) return `El archivo supera ${MAX_FILE_MB} MB.`;
    return null;
  };
  const submitAttach = async () => {
    if (attachDay === null) return;
    const fileErr = validateFile(attachFile);
    if (fileErr) { setAttachError(fileErr); return; }
    if (attachNotes.trim().length > 500) { setAttachError("Las notas no pueden superar 500 caracteres."); return; }
    setAttachError(null);
    await uploadEvidence(attachDay, attachFile!, attachNotes.trim() || null);
    setAttachDay(null);
    setAttachFile(null);
    setAttachNotes("");
  };

  const calAreaSubareas = useMemo(
    () => subareas.filter((s) => s.area_id === calArea),
    [subareas, calArea],
  );

  // Per-day info for selected area/subarea
  const calDays = useMemo(() => {
    const arr: { completed: boolean; evidenceUrl: string | null; recordId: string | null; hasReport: boolean; status: string; rejectionReason: string | null; count: number; notes: string | null }[] =
      Array.from({ length: daysInMonth }, () => ({ completed: false, evidenceUrl: null, recordId: null, hasReport: false, status: "pendiente", rejectionReason: null, count: 0, notes: null }));
    if (!calArea) return arr;
    const subFilter = calSubarea === "__none__" ? null : calSubarea;
    for (const r of reports) {
      if (r.area_id !== calArea) continue;
      if ((r.subarea_id ?? null) !== subFilter) continue;
      const dayIdx = new Date(r.report_date + "T00:00:00").getDate() - 1;
      const slot = arr[dayIdx];
      if (!slot) continue;
      slot.hasReport = true;
      slot.count += r.count ?? 0;
      if (r.notes) slot.notes = r.notes;
      if (r.completed) slot.completed = true;
      if (r.evidence_url) {
        slot.evidenceUrl = r.evidence_url;
        slot.recordId = r.id;
        slot.status = r.evidence_status ?? "pendiente";
        slot.rejectionReason = r.rejection_reason ?? null;
      } else if (!slot.recordId) {
        slot.recordId = r.id;
      }
    }
    return arr;
  }, [reports, calArea, calSubarea, daysInMonth]);

  const dateStrFor = (dayIdx: number) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(dayIdx + 1).padStart(2, "0")}`;

  const uploadEvidence = async (dayIdx: number, file: File, notes: string | null = null) => {
    if (!calArea || !file) return;
    const subFilter = calSubarea === "__none__" ? null : calSubarea;
    const dateStr = dateStrFor(dayIdx);
    setUploadingDay(dayIdx);
    try {
      const ext = file.name.split(".").pop() || "bin";
      const path = `mision-cerosh/${reportType}/${calArea}/${year}-${String(month + 1).padStart(2, "0")}/${dateStr}-${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("evidencias").upload(path, file, { upsert: false });
      if (upErr) { toast.error("Error subiendo evidencia: " + upErr.message); return; }
      const existing = calDays[dayIdx].recordId;
      if (existing) {
        const { data: updated, error } = await supabase
          .from("mision_cerosh_reports" as any)
          .update({ evidence_url: path, completed: true, evidence_status: "pendiente", approved_by: null, approved_at: null, ...(notes ? { notes } : {}) })
          .eq("id", existing)
          .select("id");
        if (error) { toast.error("Error guardando: " + error.message); return; }
        if (!updated?.length) {
          // Sin permiso sobre el registro del día: no dejar el archivo suelto ni avisar un éxito falso.
          await supabase.storage.from("evidencias").remove([path]);
          toast.error("No tienes permiso para adjuntar en este registro: lo creó otra persona de un área distinta a la tuya.");
          return;
        }
      } else {
        const { error } = await supabase.from("mision_cerosh_reports" as any).insert({
          report_type: reportType,
          area_id: calArea,
          subarea_id: subFilter,
          report_date: dateStr,
          count: 1,
          completed: true,
          evidence_url: path,
          evidence_status: "pendiente",
          notes,
          created_by: user?.id ?? null,
        });
        if (error) { toast.error("Error guardando: " + error.message); return; }
      }
      toast.success("Evidencia adjuntada. Pendiente de aprobación.");
      qc.invalidateQueries({ queryKey: ["mision_cerosh_reports", reportType] });
    } finally {
      setUploadingDay(null);
    }
  };

  const viewEvidence = async (path: string) => {
    const { data, error } = await supabase.storage.from("evidencias").createSignedUrl(path, 60);
    if (error || !data?.signedUrl) { toast.error("No se pudo abrir la evidencia"); return; }
    window.open(data.signedUrl, "_blank");
  };

  const reviewEvidence = async (recordId: string, approve: boolean, reason: string | null = null) => {
    const { error } = await supabase
      .from("mision_cerosh_reports" as any)
      .update({
        evidence_status: approve ? "aprobado" : "rechazado",
        approved_by: user?.id ?? null,
        approved_at: new Date().toISOString(),
        rejection_reason: approve ? null : reason,
      })
      .eq("id", recordId);
    if (error) { toast.error("No se pudo actualizar: " + error.message); return; }
    toast.success(approve ? "Evidencia aprobada" : "Evidencia rechazada");
    setRejectingId(null);
    setRejectionNote("");
    qc.invalidateQueries({ queryKey: ["mision_cerosh_reports", reportType] });
  };

  const openEditDay = (dayIdx: number) => {
    const d = calDays[dayIdx];
    setEditDay(dayIdx);
    setEditCount(String(d.count || 1));
    setEditNotes(d.notes ?? "");
    setEditCompleted(d.completed);
  };

  const saveDayEdit = async () => {
    if (editDay === null || !calArea) return;
    const subFilter = calSubarea === "__none__" ? null : calSubarea;
    const dateStr = dateStrFor(editDay);
    const payload = {
      count: Math.max(0, parseInt(editCount, 10) || 0),
      notes: editNotes.trim() || null,
      completed: editCompleted,
    };
    setSavingEdit(true);
    try {
      const existing = calDays[editDay].recordId;
      if (existing) {
        const { error } = await supabase.from("mision_cerosh_reports" as any).update(payload).eq("id", existing);
        if (error) { toast.error("No se pudo guardar: " + error.message); return; }
      } else {
        const { error } = await supabase.from("mision_cerosh_reports" as any).insert({
          report_type: reportType,
          area_id: calArea,
          subarea_id: subFilter,
          report_date: dateStr,
          created_by: user?.id ?? null,
          ...payload,
        });
        if (error) { toast.error("No se pudo crear: " + error.message); return; }
      }
      toast.success("Registro guardado");
      setEditDay(null);
      qc.invalidateQueries({ queryKey: ["mision_cerosh_reports", reportType] });
      qc.invalidateQueries({ queryKey: ["mision_cerosh_reports_year", reportType] });
    } finally {
      setSavingEdit(false);
    }
  };

  const deleteDayRecord = async (dayIdx: number) => {
    const d = calDays[dayIdx];
    if (!d.recordId) return;
    setConfirmDelete({ id: d.recordId, label: `el registro del día ${dayIdx + 1}` });
  };

  const performDelete = async (recordId: string) => {
    const { error } = await supabase.from("mision_cerosh_reports" as any).delete().eq("id", recordId);
    if (error) { toast.error("No se pudo eliminar: " + error.message); return; }
    toast.success("Registro eliminado");
    setEditDay(null);
    setEditRecord(null);
    qc.invalidateQueries({ queryKey: ["mision_cerosh_reports", reportType] });
    qc.invalidateQueries({ queryKey: ["mision_cerosh_reports_year", reportType] });
  };

  // Group counts per (area,subarea) per day
  const byArea = useMemo(() => {
    const map = new Map<string, { areaName: string; subareas: Map<string, { subName: string; days: number[]; rejected: boolean[]; total: number }> }>();
    for (const a of areas) {
      map.set(a.id, { areaName: a.name, subareas: new Map() });
    }
    for (const r of reports) {
      const d = new Date(r.report_date + "T00:00:00");
      const dayIdx = d.getDate() - 1;
      const ent = map.get(r.area_id);
      if (!ent) continue;
      const subKey = r.subarea_id ?? "__none__";
      const subName = r.subarea_id
        ? subareas.find((s) => s.id === r.subarea_id)?.name ?? "—"
        : "General";
      let subEnt = ent.subareas.get(subKey);
      if (!subEnt) {
        subEnt = { subName, days: Array(daysInMonth).fill(0), rejected: Array(daysInMonth).fill(false), total: 0 };
        ent.subareas.set(subKey, subEnt);
      }
      subEnt.days[dayIdx] += r.count;
      subEnt.total += r.count;
      if (r.evidence_status === "rechazado") subEnt.rejected[dayIdx] = true;
    }
    return map;
  }, [reports, areas, subareas, daysInMonth]);

  // Only show areas that have data OR let user filter
  const populatedAreas = useMemo(() => {
    return [...byArea.entries()].filter(([_, v]) => v.subareas.size > 0);
  }, [byArea]);

  // Cargar el área por defecto en cada pestaña: primero con datos, sino la primera disponible
  useEffect(() => {
    if (!calArea && areas.length > 0) {
      const firstWithData = populatedAreas[0]?.[0];
      setCalArea(firstWithData ?? areas[0].id);
      setCalSubarea("__none__");
    }
  }, [areas, populatedAreas, calArea]);

  const handleDelete = async (id: string) => {
    setConfirmDelete({ id, label: "este reporte" });
  };

  const totalMonth = reports.reduce((s, r) => s + r.count, 0);
  // Progress benchmark: assume daily target = 1 per active subarea/day
  const maxDay = Math.max(1, ...[...byArea.values()].flatMap((a) => [...a.subareas.values()].map((s) => Math.max(...s.days))));

  const Icon = meta.icon;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2">
          <div className={`w-9 h-9 rounded-lg ${meta.color} text-white flex items-center justify-center`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-lg">{meta.label}</h3>
            <p className="text-xs text-muted-foreground">
              {MONTH_NAMES[month]} {year} · Total del mes: <strong>{totalMonth}</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Calendario diario: cumplimiento + evidencia */}
      <div className="rounded-lg border p-4 space-y-3 bg-card">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h4 className="font-display font-extrabold text-base">Calendario diario</h4>
                <p className="text-xs text-muted-foreground">
                  Adjunta evidencia (foto o PDF) para registrar el día a día.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Select value={calArea} onValueChange={(v) => { setCalArea(v); setCalSubarea("__none__"); }}>
                  <SelectTrigger className="w-48"><SelectValue placeholder="Selecciona área" /></SelectTrigger>
                  <SelectContent>
                    {areas.map((a) => (<SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>))}
                  </SelectContent>
                </Select>
                <Select value={calSubarea} onValueChange={setCalSubarea} disabled={!calArea}>
                  <SelectTrigger className="w-44"><SelectValue placeholder="Subárea" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">— General —</SelectItem>
                    {calAreaSubareas.map((s) => (<SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {!calArea ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                Selecciona un área para ver el calendario del mes.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7 gap-2">
                {calDays.map((d, i) => {
                  const isUploading = uploadingDay === i;
                  const hasEvidence = !!d.evidenceUrl;
                  const isApproved = hasEvidence && d.status === "aprobado";
                  const isPending = hasEvidence && d.status === "pendiente";
                  const isRejected = hasEvidence && d.status === "rechazado";
                  const cardTone = isApproved
                    ? "border-emerald-500 bg-emerald-100 ring-1 ring-emerald-400"
                    : isPending
                    ? "border-amber-500 bg-amber-100 ring-1 ring-amber-400"
                    : isRejected
                    ? "border-rose-500 bg-rose-100 ring-1 ring-rose-400"
                    : d.completed
                    ? "border-emerald-500 bg-emerald-100 ring-1 ring-emerald-400"
                    : d.hasReport
                    ? "border-sky-500 bg-sky-100 ring-1 ring-sky-400"
                    : "bg-background";
                  return (
                    <div
                      key={i}
                      className={`rounded-md border p-2 flex flex-col gap-1.5 text-xs transition-colors ${cardTone}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">Día {i + 1} - {DAY_NAMES[new Date(year, month, i + 1).getDay()].toLowerCase()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {d.evidenceUrl ? (
                          <div className="flex flex-col gap-1 w-full">
                            <button type="button" onClick={() => viewEvidence(d.evidenceUrl!)} title="Ver evidencia">
                              <EvidencePreview path={d.evidenceUrl} className="w-full h-16" />
                            </button>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => viewEvidence(d.evidenceUrl!)}
                                className={`flex items-center gap-1 hover:underline ${
                                  isApproved ? "text-emerald-700" : isRejected ? "text-rose-700" : "text-amber-700"
                                }`}
                                title="Ver evidencia"
                              >
                                <FileCheck2 className="w-3.5 h-3.5" />
                                <span>Ver</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => downloadEvidence(d.evidenceUrl!)}
                                className="flex items-center gap-1 text-foreground hover:underline"
                                title="Descargar evidencia"
                              >
                                <Download className="w-3.5 h-3.5" />
                                <span>Descargar</span>
                              </button>
                            </div>
                          </div>
                        ) : !canAttach ? (
                          <span className="text-muted-foreground">Sin soporte</span>
                        ) : (
                          <button
                            type="button"
                            disabled={isUploading}
                            onClick={() => openAttach(i)}
                            className="flex items-center gap-1 cursor-pointer text-muted-foreground hover:text-foreground disabled:opacity-50"
                          >
                            {isUploading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Paperclip className="w-3.5 h-3.5" />
                            )}
                            <span>{isUploading ? "Subiendo..." : "Adjuntar"}</span>
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1 flex-wrap">
                        {d.recordId && (
                          <button
                            type="button"
                            title="Editar registro"
                            onClick={() => openEditDay(i)}
                            className="p-1 rounded border bg-background hover:bg-muted text-foreground"
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                        )}
                        {hasEvidence && canAttach && (
                          <button
                            type="button"
                            title="Reemplazar evidencia"
                            disabled={isUploading}
                            onClick={() => openAttach(i)}
                            className="p-1 rounded border bg-background hover:bg-muted text-foreground cursor-pointer disabled:opacity-50"
                          >
                            {isUploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                          </button>
                        )}
                        {d.recordId && (
                          <button
                            type="button"
                            title="Eliminar registro"
                            onClick={() => deleteDayRecord(i)}
                            className="p-1 rounded border bg-background hover:bg-rose-100 text-rose-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      {hasEvidence && (
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                              isApproved
                                ? "bg-emerald-600 text-white"
                                : isRejected
                                ? "bg-rose-600 text-white"
                                : "bg-amber-500 text-white"
                            }`}
                          >
                            {isApproved ? "Aprobada" : isRejected ? "Rechazada" : "Pendiente"}
                          </span>
                          {canManage && !isApproved && d.recordId && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                title="Aprobar"
                                onClick={() => reviewEvidence(d.recordId!, true)}
                                className="p-0.5 rounded hover:bg-emerald-100 text-emerald-700"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                              {!isRejected && (
                                <button
                                  type="button"
                                  title="Rechazar"
                                  onClick={() => {
                                    setRejectingId(d.recordId!);
                                    setRejectionNote("");
                                  }}
                                  className="p-0.5 rounded hover:bg-rose-100 text-rose-700"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                      {canManage && d.recordId && rejectingId === d.recordId && (
                        <div className="mt-1 space-y-1 rounded border border-rose-200 bg-rose-50/60 p-1.5">
                          <Textarea
                            value={rejectionNote}
                            onChange={(e) => setRejectionNote(e.target.value)}
                            placeholder="Motivo del rechazo…"
                            rows={2}
                            autoFocus
                            className="text-[11px] min-h-[48px] resize-none bg-background"
                          />
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => { setRejectingId(null); setRejectionNote(""); }}
                              className="text-[10px] px-1.5 py-0.5 rounded hover:bg-muted text-muted-foreground"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              onClick={() => reviewEvidence(d.recordId!, false, rejectionNote.trim() || null)}
                              className="text-[10px] px-2 py-0.5 rounded bg-rose-600 text-white hover:bg-rose-700"
                            >
                              Rechazar
                            </button>
                          </div>
                        </div>
                      )}
                      {isRejected && d.rejectionReason && (
                        <p
                          className="text-[10px] text-rose-700 leading-tight break-words"
                          title={d.rejectionReason}
                        >
                          <span className="font-semibold">Motivo:</span> {d.rejectionReason}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
      </div>

      {/* Diálogo de adjuntar evidencia */}
      <Dialog open={attachDay !== null} onOpenChange={(o) => { if (!o && uploadingDay === null) setAttachDay(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Adjuntar evidencia — Día {(attachDay ?? 0) + 1} de {MONTH_NAMES[month]}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Archivo (imagen o PDF, máx. {MAX_FILE_MB} MB) *</Label>
              <Input
                type="file"
                accept="image/*,application/pdf"
                className="cursor-pointer border-sky-400 bg-sky-50 text-sky-900 file:mr-3 file:rounded file:border-0 file:bg-sky-600 file:px-3 file:py-1 file:text-white hover:file:bg-sky-700 focus-visible:ring-sky-400"
                onChange={(e) => {
                  const f = e.target.files?.[0] ?? null;
                  setAttachFile(f);
                  setAttachError(validateFile(f));
                }}
              />
              {attachFile && (
                <div className="flex items-center gap-3 rounded border bg-muted/30 p-2">
                  {attachFile.type.startsWith("image/") ? (
                    <img
                      src={URL.createObjectURL(attachFile)}
                      alt="Vista previa del archivo seleccionado"
                      className="w-16 h-16 rounded border object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded border bg-muted/40 flex items-center justify-center text-muted-foreground">
                      <FileCheck2 className="w-6 h-6" />
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground break-all">
                    {attachFile.name} — {(attachFile.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
              )}
            </div>
            {attachDay !== null && calDays[attachDay]?.evidenceUrl && (
              <div className="space-y-1.5">
                <Label>Evidencia actual</Label>
                <div className="flex items-center gap-3 rounded border bg-muted/30 p-2">
                  <EvidencePreview path={calDays[attachDay]!.evidenceUrl!} className="w-16 h-16" />
                  <div className="flex gap-2">
                    <Button type="button" size="sm" variant="outline" onClick={() => viewEvidence(calDays[attachDay]!.evidenceUrl!)}>
                      <FileCheck2 className="w-4 h-4 mr-1" /> Ver
                    </Button>
                    <Button type="button" size="sm" variant="outline" onClick={() => downloadEvidence(calDays[attachDay]!.evidenceUrl!)}>
                      <Download className="w-4 h-4 mr-1" /> Descargar
                    </Button>
                  </div>
                </div>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Notas (opcional)</Label>
              <Textarea
                rows={3}
                maxLength={500}
                value={attachNotes}
                onChange={(e) => setAttachNotes(e.target.value)}
                placeholder="Observaciones sobre la evidencia…"
              />
              <p className="text-xs text-muted-foreground text-right">{attachNotes.length}/500</p>
            </div>
            {attachError && <p className="text-sm text-rose-600">{attachError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAttachDay(null)} disabled={uploadingDay !== null}>
              Cancelar
            </Button>
            <Button onClick={submitAttach} disabled={uploadingDay !== null || !attachFile || !!attachError}>
              {uploadingDay !== null ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" />Subiendo…</>) : "Guardar evidencia"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo de edición / creación de registro diario */}
      <Dialog open={editDay !== null} onOpenChange={(o) => { if (!o) setEditDay(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editDay !== null && calDays[editDay]?.recordId ? "Editar" : "Crear"} registro — Día {(editDay ?? 0) + 1} de {MONTH_NAMES[month]}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label>Cantidad</Label>
              <Input type="number" min={0} value={editCount} onChange={(e) => setEditCount(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Observaciones</Label>
              <Textarea rows={3} value={editNotes} onChange={(e) => setEditNotes(e.target.value)} placeholder="Detalle del reporte…" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Checkbox checked={editCompleted} onCheckedChange={(v) => setEditCompleted(Boolean(v))} />
              Marcar como cumplido
            </label>
          </div>
          <DialogFooter className="gap-2">
            {editDay !== null && calDays[editDay]?.recordId && (
              <Button variant="destructive" onClick={() => deleteDayRecord(editDay)}>
                <Trash2 className="w-4 h-4 mr-1" /> Eliminar
              </Button>
            )}
            <Button variant="outline" onClick={() => setEditDay(null)}>Cancelar</Button>
            <Button onClick={saveDayEdit} disabled={savingEdit}>
              {savingEdit ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : null} Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tendencia mensual de cumplimiento */}
      {calArea && (() => {
        const subFilter = calSubarea === "__none__" ? null : calSubarea;
        const perMonth = Array.from({ length: 12 }, (_, m) => {
          const days = new Set<number>();
          const rejected = new Set<number>();
          for (const r of yearReports) {
            if (r.area_id !== calArea) continue;
            if ((r.subarea_id ?? null) !== subFilter) continue;
            const d = new Date(r.report_date + "T00:00:00");
            if (d.getMonth() !== m) continue;
            if (r.evidence_status === "rechazado") rejected.add(d.getDate());
            else if (r.completed) days.add(d.getDate());
          }
          for (const day of rejected) days.delete(day);
          const dim = new Date(year, m + 1, 0).getDate();
          const pct = Math.round((days.size / dim) * 100);
          return { month: MONTH_NAMES[m].slice(0, 3), pct, days: days.size, dim, rejected: rejected.size };
        });
        const avg = Math.round(perMonth.reduce((s, x) => s + x.pct, 0) / 12);
        const strokeColor =
          reportType === "orden_aseo" ? "#10b981" : reportType === "accion_preventiva" ? "#f59e0b" : "#f43f5e";
        const areaName = areas.find((a) => a.id === calArea)?.name ?? "";
        const subName = subFilter ? subareas.find((s) => s.id === subFilter)?.name ?? "" : "General";
        return (
          <div className="rounded-lg border p-4 space-y-3 bg-card">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h4 className="font-display font-extrabold text-base">Tendencia de cumplimiento {year}</h4>
                <p className="text-xs text-muted-foreground">
                  {areaName} · {subName} · Promedio anual{" "}
                  <strong className="text-foreground">{avg}%</strong>
                </p>
              </div>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={perMonth} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id={`grad-${reportType}`} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={strokeColor} stopOpacity={0.4} />
                      <stop offset="100%" stopColor={strokeColor} stopOpacity={1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                    tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    formatter={(value: any, _n: any, p: any) => [
                      `${value}% (${p.payload.days}/${p.payload.dim} días)`,
                      "Cumplimiento",
                    ]}
                  />
                  <ReferenceLine y={avg} stroke={strokeColor} strokeDasharray="4 4" opacity={0.5} />
                  <Line
                    type="monotone"
                    dataKey="pct"
                    stroke={`url(#grad-${reportType})`}
                    strokeWidth={3}
                    dot={{ r: 4, fill: strokeColor, stroke: "white", strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      })()}

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Cargando...</p>
      ) : populatedAreas.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          Sin reportes registrados en {MONTH_NAMES[month]} {year}.
        </div>
      ) : (
        <div className="space-y-4">
          {populatedAreas.map(([areaId, areaData]) => (
            <div key={areaId} className="rounded-lg border p-4 space-y-3">
              <h4 className="font-display font-extrabold text-base">{areaData.areaName}</h4>
              {[...areaData.subareas.entries()].map(([subKey, subData]) => (
                (() => {
                  const validDays = subData.days.reduce(
                    (n, v, i) => n + (v > 0 && !subData.rejected[i] ? 1 : 0),
                    0,
                  );
                  const rejectedDays = subData.rejected.filter(Boolean).length;
                  const compliancePct = Math.round((validDays / daysInMonth) * 100);
                  const toneClass =
                    compliancePct >= 80
                      ? "text-emerald-600"
                      : compliancePct >= 50
                      ? "text-amber-600"
                      : "text-rose-600";
                  const barGradient =
                    reportType === "orden_aseo"
                      ? "from-emerald-400 to-emerald-600"
                      : reportType === "accion_preventiva"
                      ? "from-amber-400 to-amber-600"
                      : "from-rose-400 to-rose-600";
                  return (
                    <div key={subKey} className="space-y-2.5">
                      <div className="flex items-center justify-between text-sm gap-3 flex-wrap">
                        <span className="font-medium">{subData.subName}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground">
                            {validDays}/{daysInMonth} días
                            {rejectedDays > 0 && (
                              <> · <span className="text-rose-600 font-medium">{rejectedDays} rechazado{rejectedDays !== 1 ? "s" : ""}</span></>
                            )}
                            {" · "}Total <strong className="text-foreground">{subData.total}</strong>
                          </span>
                          <span className={`font-display font-extrabold text-base tabular-nums ${toneClass}`}>
                            {compliancePct}%
                          </span>
                        </div>
                      </div>
                      {/* Daily bars per day of month */}
                      <div className="flex gap-[3px] items-end h-16 bg-muted/40 rounded-md p-1.5 ring-1 ring-border/50">
                        {subData.days.map((v, i) => {
                          const pct = v > 0 ? Math.max(15, (v / maxDay) * 100) : 0;
                          const isRejected = subData.rejected[i];
                          return (
                            <div
                              key={i}
                              className="flex-1 flex flex-col items-center justify-end gap-1"
                              title={`Día ${i + 1}: ${v}${isRejected ? " · Rechazado" : ""}`}
                            >
                              <div
                                className={`w-full rounded-sm transition-all ${
                                  isRejected
                                    ? "bg-gradient-to-t from-rose-500 to-rose-600 shadow-sm"
                                    : v > 0
                                    ? `bg-gradient-to-t ${barGradient} shadow-sm`
                                    : "bg-muted"
                                }`}
                                style={{
                                  height: `${isRejected && pct === 0 ? 20 : pct}%`,
                                  minHeight: v > 0 || isRejected ? 6 : 2,
                                }}
                              />
                              <span
                                className={`text-[9px] leading-none ${
                                  isRejected ? "text-rose-600 font-semibold" : "text-muted-foreground"
                                }`}
                              >
                                {i + 1}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      {/* Compliance progress bar */}
                      <div className="relative h-2.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className={`absolute inset-y-0 left-0 rounded-full bg-gradient-to-r ${barGradient} transition-all duration-500`}
                          style={{ width: `${compliancePct}%` }}
                        />
                      </div>
                    </div>
                  );
                })()
              ))}
            </div>
          ))}
        </div>
      )}

      {reports.length > 0 && canManageRecords && (
        <details className="rounded-lg border p-3">
          <summary className="cursor-pointer text-sm font-medium">Ver registros ({reports.length})</summary>
          <div className="mt-3 max-h-64 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="text-muted-foreground">
                <tr className="text-left">
                  <th className="py-1 pr-2">Fecha</th>
                  <th className="py-1 pr-2">Área</th>
                  <th className="py-1 pr-2">Subárea</th>
                  <th className="py-1 pr-2">Cant.</th>
                  <th className="py-1 pr-2">Notas</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {reports.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="py-1 pr-2">{r.report_date}</td>
                    <td className="py-1 pr-2">{areas.find((a) => a.id === r.area_id)?.name ?? "—"}</td>
                    <td className="py-1 pr-2">{r.subarea_id ? subareas.find((s) => s.id === r.subarea_id)?.name ?? "—" : "General"}</td>
                    <td className="py-1 pr-2">{r.count}</td>
                    <td className="py-1 pr-2 max-w-[200px] truncate">{r.notes ?? ""}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => {
                            setEditRecord(r);
                            setRecCount(String(r.count ?? 1));
                            setRecNotes(r.notes ?? "");
                          }}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleDelete(r.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}

      <AlertDialog open={!!confirmDelete} onOpenChange={(o) => { if (!o) setConfirmDelete(null); }}>
        <AlertDialogContent className="sm:max-w-sm rounded-lg border-border/70">
          <AlertDialogHeader className="items-center text-center">
            <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <Trash2 className="h-5 w-5 text-destructive" />
            </div>
            <AlertDialogTitle className="text-lg">¿Eliminar registro?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Se eliminará {confirmDelete?.label ?? "este registro"} de forma permanente. Esta acción no se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center gap-2">
            <AlertDialogCancel className="mt-0">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={deleting}
              onClick={async (e) => {
                e.preventDefault();
                if (!confirmDelete) return;
                setDeleting(true);
                try {
                  await performDelete(confirmDelete.id);
                  setConfirmDelete(null);
                } finally {
                  setDeleting(false);
                }
              }}
            >
              {deleting ? "Eliminando…" : "Eliminar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!editRecord} onOpenChange={(o) => { if (!o) setEditRecord(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Editar registro {editRecord?.report_date ?? ""}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Cantidad</Label>
              <Input type="number" min={0} value={recCount} onChange={(e) => setRecCount(e.target.value)} />
            </div>
            <div>
              <Label>Notas</Label>
              <Textarea value={recNotes} onChange={(e) => setRecNotes(e.target.value)} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditRecord(null)}>Cancelar</Button>
            <Button
              disabled={savingRecord}
              onClick={async () => {
                if (!editRecord) return;
                setSavingRecord(true);
                try {
                  const { error } = await supabase
                    .from("mision_cerosh_reports" as any)
                    .update({
                      count: Math.max(0, parseInt(recCount, 10) || 0),
                      notes: recNotes.trim() || null,
                    })
                    .eq("id", editRecord.id);
                  if (error) { toast.error("No se pudo guardar: " + error.message); return; }
                  toast.success("Registro actualizado");
                  setEditRecord(null);
                  qc.invalidateQueries({ queryKey: ["mision_cerosh_reports", reportType] });
                  qc.invalidateQueries({ queryKey: ["mision_cerosh_reports_year", reportType] });
                } finally {
                  setSavingRecord(false);
                }
              }}
            >
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function MisionCeroshPage({ restrictAreaKey }: { restrictAreaKey?: string } = {}) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [tab, setTab] = useState<ReportType | "dashboard">("orden_aseo");
  const { user, hasRole, isSuperAdmin, profile } = useAuth();
  const ANDRES_ID = "d6dc750a-4192-46b8-b92f-e297a13f361e";
  const canViewDashboard =
    !restrictAreaKey && (isSuperAdmin || user?.id === ANDRES_ID);

  const { data: allAreas = [] } = useAreas();
  const { data: memberships = [] } = useMemberships();
  const seesAll =
    isSuperAdmin || user?.id === ANDRES_ID || Boolean((profile as any)?.mision_cerosh_admin);
  const restrictAreaId = useMemo(() => {
    if (restrictAreaKey) {
      const name = AREA_KEY_TO_NAME[restrictAreaKey];
      return allAreas.find((a) => a.name === name)?.id ?? null;
    }
    // /mision-cerosh: privileged users see everything; others fall back to their area
    if (seesAll) return null;
    const myMembership = memberships.find((m) => m.user_id === user?.id);
    return myMembership?.area_id ?? null;
  }, [restrictAreaKey, allAreas, seesAll, memberships, user?.id]);
  const areaLabel = restrictAreaKey
    ? AREA_KEY_TO_NAME[restrictAreaKey]
    : restrictAreaId
    ? allAreas.find((a) => a.id === restrictAreaId)?.name ?? null
    : null;

  const years = [now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <img src={misionLogo.url} alt="Misión CerOSH" className="w-16 h-16 object-contain" />
          <div>
            <h1 className="font-display font-extrabold text-2xl">
              Misión CerOSH{areaLabel ? ` · ${areaLabel}` : ""}
            </h1>
            <p className="text-sm text-muted-foreground">
              Control diario de Orden y Aseo, Acciones Preventivas y Accidentes de Trabajo por área y subárea.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={String(month)} onValueChange={(v) => setMonth(Number(v))}>
            <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
            <SelectContent>
              {MONTH_NAMES.map((m, i) => (<SelectItem key={i} value={String(i)}>{m}</SelectItem>))}
            </SelectContent>
          </Select>
          <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
            <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
            <SelectContent>
              {years.map((y) => (<SelectItem key={y} value={String(y)}>{y}</SelectItem>))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as ReportType)}>
        <TabsList className="flex-wrap h-auto gap-1 bg-transparent p-0">
          <TabsTrigger
            value="orden_aseo"
            className="border border-emerald-300 bg-emerald-50 text-emerald-800 data-[state=active]:bg-emerald-600 data-[state=active]:text-white data-[state=active]:border-emerald-600"
          >
            Orden y Aseo
          </TabsTrigger>
          <TabsTrigger
            value="accion_preventiva"
            className="border border-amber-300 bg-amber-50 text-amber-800 data-[state=active]:bg-amber-500 data-[state=active]:text-white data-[state=active]:border-amber-500"
          >
            Acción Preventiva
          </TabsTrigger>
          <TabsTrigger
            value="accidente_trabajo"
            className="border border-rose-300 bg-rose-50 text-rose-800 data-[state=active]:bg-rose-600 data-[state=active]:text-white data-[state=active]:border-rose-600"
          >
            Accidentes
          </TabsTrigger>
          {canViewDashboard && (
            <TabsTrigger
              value="dashboard"
              className="border border-indigo-300 bg-indigo-50 text-indigo-800 data-[state=active]:bg-indigo-600 data-[state=active]:text-white data-[state=active]:border-indigo-600"
            >
              <BarChart3 className="w-4 h-4 mr-1" /> Dashboard
            </TabsTrigger>
          )}
        </TabsList>
        <TabsContent value="orden_aseo" className="mt-6">
          <ReportSection reportType="orden_aseo" year={year} month={month} restrictAreaId={restrictAreaId} />
        </TabsContent>
        <TabsContent value="accion_preventiva" className="mt-6">
          <ReportSection reportType="accion_preventiva" year={year} month={month} restrictAreaId={restrictAreaId} />
        </TabsContent>
        <TabsContent value="accidente_trabajo" className="mt-6">
          <ReportSection reportType="accidente_trabajo" year={year} month={month} restrictAreaId={restrictAreaId} />
        </TabsContent>
        {canViewDashboard && (
          <TabsContent value="dashboard" className="mt-6">
            <MisionCeroshDashboard year={year} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}

function DashboardChart({
  title,
  reportType,
  year,
  color,
}: {
  title: string;
  reportType: ReportType;
  year: number;
  color: string;
}) {
  const { data: areas = [] } = useAreas();
  const { data: yearReports = [] } = useYearReports(reportType, year);

  const chartData = useMemo(() => {
    // For each month, for each area, count valid (completed & not rejected) days
    return Array.from({ length: 12 }, (_, m) => {
      const row: Record<string, any> = { month: MONTH_NAMES[m].slice(0, 3) };
      const daysInMonth = new Date(year, m + 1, 0).getDate();
      for (const a of areas) {
        // per-subarea distinct completed-not-rejected days
        const bySub = new Map<string, { valid: Set<number>; rejected: Set<number> }>();
        for (const r of yearReports) {
          if (r.area_id !== a.id) continue;
          const d = new Date(r.report_date + "T00:00:00");
          if (d.getMonth() !== m) continue;
          const key = r.subarea_id ?? "__none__";
          let s = bySub.get(key);
          if (!s) { s = { valid: new Set(), rejected: new Set() }; bySub.set(key, s); }
          if (r.evidence_status === "rechazado") s.rejected.add(d.getDate());
          else if (r.completed) s.valid.add(d.getDate());
        }
        if (bySub.size === 0) { row[a.name] = 0; continue; }
        let totalPct = 0;
        for (const s of bySub.values()) {
          for (const day of s.rejected) s.valid.delete(day);
          totalPct += (s.valid.size / daysInMonth) * 100;
        }
        row[a.name] = Math.round(totalPct / bySub.size);
      }
      return row;
    });
  }, [yearReports, areas, year]);

  const palette = [
    "#10b981", "#f59e0b", "#f43f5e", "#6366f1", "#0ea5e9",
    "#a855f7", "#14b8a6", "#f97316", "#84cc16", "#ec4899",
  ];

  return (
    <div className="rounded-lg border p-4 space-y-3 bg-card">
      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-full" style={{ background: color }} />
        <h4 className="font-display font-extrabold text-base">{title}</h4>
        <span className="text-xs text-muted-foreground ml-auto">
          Cumplimiento mensual (%) por área · {year}
        </span>
      </div>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(v) => `${v}%`}
              tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
            />
            <Tooltip
              contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 8,
                fontSize: 12,
              }}
              formatter={(v: any) => [`${v}%`, ""]}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {areas.map((a, i) => (
              <Bar
                key={a.id}
                dataKey={a.name}
                fill={palette[i % palette.length]}
                radius={[3, 3, 0, 0]}
                maxBarSize={20}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function MisionCeroshDashboard({ year }: { year: number }) {
  return (
    <div className="space-y-6">
      <DashboardChart title="Orden y Aseo" reportType="orden_aseo" year={year} color="#10b981" />
      <DashboardChart title="Acción Preventiva" reportType="accion_preventiva" year={year} color="#f59e0b" />
      <DashboardChart title="Accidentes de Trabajo" reportType="accidente_trabajo" year={year} color="#f43f5e" />
    </div>
  );
}