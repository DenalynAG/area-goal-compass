import { useMemo, useState, type ReactNode } from "react";
// Momento Seguro: OBSERVAR → REGISTRAR → INTERVENIR → SEGUIR → MEDIR
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAreas, useSubareas, useProfiles } from "@/hooks/useSupabaseData";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchableSelect } from "@/components/ui/searchable-select";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import SignaturePad from "@/components/SignaturePad";
import {
  ShieldCheck, AlertTriangle, Lightbulb, Plus, Pencil, Trash2, Search, Filter,
  Paperclip, History, BarChart3, ClipboardList, Loader2, Download, X,
  Trophy, CalendarDays, Building2, HeartHandshake, Timer,
  TrendingUp, Target, CheckCircle2, ArrowRight, Sparkles, Award, MapPin, ChevronRight,
} from "lucide-react";
import MomentoSeguroIndicatorModal from "@/components/MomentoSeguroIndicatorModal";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  PieChart, Pie, Cell, AreaChart, Area, LineChart, Line,
} from "recharts";
import {
  HOTEL_AREA_OPTIONS, MISION_CEROSH_SUBTITLE, MISION_CEROSH_TAGLINE,
} from "@/lib/hotelAreas";
import misionLogo from "@/assets/mision-cerosh-logo.png.asset.json";
import {
  buildCollaboratorProfileIndex,
  getObservedCollaboratorKey,
  getObservedCollaboratorOptions,
} from "@/lib/momentoSeguroCollaborators";

const NONE = "__none__";

type Category = "comportamiento_seguro" | "oportunidad_mejora" | "comportamiento_inseguro";
type RiskLevel = "bajo" | "medio" | "alto" | "critico";
type Status = "abierta" | "en_seguimiento" | "cerrada";

interface Observation {
  id: string;
  observation_date: string;
  observation_time: string | null;
  area_id: string | null;
  subarea_id: string | null;
  location: string | null;
  hotel_area: string | null;
  process: string | null;
  is_ambassador: boolean | null;
  ambassador_at: string | null;
  observer_user_id: string | null;
  observer_name: string | null;
  observed_user_id: string | null;
  observed_name: string | null;
  observed_document: string | null;
  observed_position: string | null;
  category: Category;
  behavior_category: string | null;
  description: string;
  contributing_factors: string[];
  associated_risk: string | null;
  risk_level: RiskLevel;
  evidence_urls: string[];
  immediate_actions: string | null;
  followup_required: boolean;
  followup_responsible_user_id: string | null;
  followup_due_date: string | null;
  followup_notes: string | null;
  status: Status;
  closed_at: string | null;
  signature_observer: string | null;
  signature_observed: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  activity_observed: string | null;
  observation_type: string | null;
  hazard: string | null;
  intervention_options: string[] | null;
  intervention_comments: string | null;
  action_required: string | null;
}

const CATEGORY_META: Record<Category, { label: string; icon: any; chip: string; dot: string }> = {
  comportamiento_seguro: { label: "Comportamiento seguro", icon: ShieldCheck, chip: "bg-[hsl(var(--success)/0.15)] text-[hsl(var(--success))]", dot: "🟢" },
  oportunidad_mejora: { label: "Oportunidad de mejora", icon: Lightbulb, chip: "bg-[hsl(var(--warning)/0.15)] text-[hsl(var(--warning))]", dot: "🟡" },
  comportamiento_inseguro: { label: "Comportamiento inseguro", icon: AlertTriangle, chip: "bg-destructive/15 text-destructive", dot: "🔴" },
};

const RISK_META: Record<RiskLevel, { label: string; chip: string }> = {
  bajo: { label: "Bajo", chip: "bg-[hsl(var(--success)/0.15)] text-[hsl(var(--success))]" },
  medio: { label: "Medio", chip: "bg-[hsl(var(--warning)/0.15)] text-[hsl(var(--warning))]" },
  alto: { label: "Alto", chip: "bg-destructive/10 text-destructive" },
  critico: { label: "Crítico", chip: "bg-destructive/15 text-destructive" },
};

// Estados de la acción / seguimiento (se conservan los valores guardados)
const STATUS_META: Record<Status, { label: string; chip: string }> = {
  abierta: { label: "Pendiente", chip: "bg-muted text-foreground" },
  en_seguimiento: { label: "En proceso", chip: "bg-[hsl(var(--primary)/0.15)] text-[hsl(var(--primary))]" },
  cerrada: { label: "Cerrado", chip: "bg-[hsl(var(--success)/0.15)] text-[hsl(var(--success))]" },
};
const OVERDUE_META = { label: "Vencido", chip: "bg-destructive/15 text-destructive" };

const OBS_TYPES = [
  { value: "comportamiento", label: "Comportamiento" },
  { value: "condicion", label: "Condición" },
  { value: "ambos", label: "Comportamiento + condición" },
];
const obsTypeLabel = (v: string | null) => OBS_TYPES.find((t) => t.value === v)?.label ?? "—";

const HAZARDS = [
  "Biomecánico", "Locativo", "Mecánico", "Eléctrico", "Químico", "Físico", "Biológico",
  "Seguridad / público", "Incendio", "Tránsito / movilidad", "Otro",
];

const RISK_SUGGESTIONS = [
  "Caída al mismo nivel", "Caída de objetos", "Sobreesfuerzo", "Postura prolongada",
  "Contacto eléctrico", "Cortes", "Quemaduras", "Exposición a sustancias químicas",
];

const INTERVENTIONS = [
  "Se reconoció una buena práctica",
  "Se realizó retroalimentación",
  "Se corrigió inmediatamente",
  "Se acordó una acción de mejora",
  "Se requiere seguimiento",
  "No requirió intervención",
];

const BEHAVIOR_CATEGORIES = [
  "Uso de EPP",
  "Herramientas y equipos",
  "Orden y aseo",
  "Posición / ergonomía",
  "Procedimientos de trabajo",
  "Trabajo en alturas",
  "Manipulación de químicos",
  "Manipulación de alimentos",
  "Riesgo eléctrico",
  "Vehículos y desplazamientos",
  "Reacción de las personas",
  "Otro",
];

const CONTRIBUTING_FACTORS = [
  "Falta de capacitación",
  "Exceso de confianza",
  "Prisa / presión de tiempo",
  "Fatiga",
  "Procedimiento inexistente o poco claro",
  "EPP no disponible",
  "Herramienta inadecuada",
  "Condiciones del entorno",
  "Falta de supervisión",
  "Comunicación deficiente",
];

const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const MONTH_GOAL = 100;

const todayISO = () => new Date().toISOString().slice(0, 10);

// ¿La observación tiene una acción de gestión asociada?
const hasAction = (o: Partial<Observation>) =>
  !!o.followup_required || (o.category !== "comportamiento_seguro" && !!(o.action_required || o.followup_due_date));

// Estado efectivo de la acción, con vencimiento automático
const actionStatus = (o: Observation): { label: string; chip: string; key: "pendiente" | "en_proceso" | "cerrado" | "vencido" } => {
  if (o.status === "cerrada") return { ...STATUS_META.cerrada, key: "cerrado" };
  if (o.followup_due_date && o.followup_due_date < todayISO()) return { ...OVERDUE_META, key: "vencido" };
  if (o.status === "en_seguimiento") return { ...STATUS_META.en_seguimiento, key: "en_proceso" };
  return { ...STATUS_META.abierta, key: "pendiente" };
};

// Regla: la etiqueta "Pendiente" solo se visualiza cuando el comportamiento NO es seguro.
const showStatusBadge = (o: Observation) =>
  o.category !== "comportamiento_seguro" || STATUS_META[o.status]?.label !== "Pendiente";
const showFollowupBadge = (o: Observation) =>
  o.category !== "comportamiento_seguro" || actionStatus(o).key !== "pendiente";

const emptyForm = (): Partial<Observation> => ({
  observation_date: todayISO(),
  observation_time: new Date().toTimeString().slice(0, 5),
  category: "comportamiento_seguro",
  observation_type: "comportamiento",
  risk_level: "bajo",
  status: "abierta",
  description: "",
  contributing_factors: [],
  evidence_urls: [],
  intervention_options: [],
  followup_required: false,
  hotel_area: null,
  process: "",
  activity_observed: "",
  is_ambassador: false,
});

const SUCCESS_MESSAGE =
  "¡Momento Seguro registrado exitosamente! Gracias por fortalecer la cultura preventiva de Oshpitality Group. Cada Momento Seguro contribuye a proteger a nuestros colaboradores y huéspedes.";


function useObservations() {
  return useQuery({
    queryKey: ["safe_moment_observations"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("safe_moment_observations")
        .select("*")
        .order("observation_date", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Observation[];
    },
  });
}

function useObservationHistory() {
  return useQuery({
    queryKey: ["safe_moment_history"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("activity_log")
        .select("*")
        .eq("table_name", "safe_moment_observations")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export default function MomentoSeguroPage() {
  const { user, isSuperAdmin } = useAuth();
  const qc = useQueryClient();
  const { data: areas = [] } = useAreas();
  const { data: subareas = [] } = useSubareas();
  const { data: profiles = [] } = useProfiles();
  const { data: observations = [], isLoading } = useObservations();
  const { data: history = [] } = useObservationHistory();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Observation | null>(null);
  const [form, setForm] = useState<Partial<Observation>>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toDelete, setToDelete] = useState<Observation | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [fArea, setFArea] = useState(NONE);
  const [fCategory, setFCategory] = useState(NONE);
  const [fRisk, setFRisk] = useState(NONE);
  const [fStatus, setFStatus] = useState(NONE);
  const [fHazard, setFHazard] = useState(NONE);
  const [fObsType, setFObsType] = useState(NONE);
  const [fObserver, setFObserver] = useState(NONE);
  const [fCollaborator, setFCollaborator] = useState(NONE);
  const [fFrom, setFFrom] = useState("");
  const [fTo, setFTo] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const areaOptions = HOTEL_AREA_OPTIONS;
  const subareaOptions = subareas.map((s) => ({ value: s.id, label: s.name }));
  const profileOptions = profiles.map((p) => ({ value: p.id, label: p.name }));
  const collaboratorProfileIndex = useMemo(() => buildCollaboratorProfileIndex(profiles), [profiles]);
  const collaboratorOptions = useMemo(
    () => getObservedCollaboratorOptions(observations, profiles),
    [observations, profiles],
  );

  // Etiqueta de área: nueva lista oficial, con respaldo a registros antiguos
  const areaLabel = (o: Observation) =>
    o.hotel_area ?? areas.find((a) => a.id === o.area_id)?.name ?? "Sin área";

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return observations.filter((o) => {
      const aLabel = o.hotel_area ?? areas.find((a) => a.id === o.area_id)?.name ?? "";
      if (fArea !== NONE && aLabel !== fArea) return false;
      if (fCategory !== NONE && o.category !== fCategory) return false;
      if (fRisk !== NONE && o.risk_level !== fRisk) return false;
      if (fStatus !== NONE && o.status !== fStatus) return false;
      if (fHazard !== NONE && o.hazard !== fHazard) return false;
      if (fObsType !== NONE && o.observation_type !== fObsType) return false;
      if (fObserver !== NONE && o.observer_user_id !== fObserver) return false;
      if (fCollaborator !== NONE && getObservedCollaboratorKey(o, collaboratorProfileIndex) !== fCollaborator) return false;
      if (fFrom && o.observation_date < fFrom) return false;
      if (fTo && o.observation_date > fTo) return false;
      if (q) {
        const hay = [o.observed_name, o.observer_name, o.description, o.location,
          o.behavior_category, o.associated_risk, o.process, o.activity_observed, o.hazard, aLabel]
          .filter(Boolean).join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [observations, areas, search, fArea, fCategory, fRisk, fStatus, fHazard, fObsType, fObserver, fCollaborator, collaboratorProfileIndex, fFrom, fTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = filtered.slice((page - 1) * pageSize, page * pageSize);

  const [activeTab, setActiveTab] = useState("observaciones");
  const [detail, setDetail] = useState<Observation | null>(null);

  const resetFilters = () => {
    setSearch(""); setFArea(NONE); setFCategory(NONE); setFRisk(NONE); setFStatus(NONE);
    setFHazard(NONE); setFObsType(NONE); setFObserver(NONE); setFCollaborator(NONE);
    setFFrom(""); setFTo(""); setPage(1);
  };


  // Indicadores de cultura preventiva
  const indicators = useMemo(() => {
    const total = filtered.length;
    const by = (c: Category) => filtered.filter((o) => o.category === c).length;
    const safe = by("comportamiento_seguro");
    const open = filtered.filter((o) => o.status !== "cerrada").length;
    const closed = filtered.filter((o) => o.status === "cerrada").length;
    const today = new Date();
    const ym = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
    const monthCount = filtered.filter((o) => (o.observation_date ?? "").startsWith(ym)).length;
    const overdue = filtered.filter((o) => actionStatus(o).key === "vencido").length;
    const pendingFollowups = filtered.filter((o) => hasAction(o) && o.status !== "cerrada").length;
    const improvements = filtered.filter((o) => o.category === "oportunidad_mejora");
    const improvementsClosed = improvements.filter((o) => o.status === "cerrada").length;
    const ambassadors = filtered.filter((o) => o.is_ambassador).length;

    const stats = new Map<string, { total: number; safe: number }>();
    filtered.forEach((o) => {
      const name = o.hotel_area ?? areas.find((a) => a.id === o.area_id)?.name ?? "Sin área";
      const s = stats.get(name) ?? { total: 0, safe: 0 };
      s.total += 1;
      if (o.category === "comportamiento_seguro") s.safe += 1;
      stats.set(name, s);
    });
    const entries = Array.from(stats, ([area, s]) => ({ area, ...s }));
    const topArea = entries.slice().sort((a, b) => b.total - a.total)[0];
    const topSafe = entries.filter((e) => e.total >= 1)
      .map((e) => ({ ...e, pct: Math.round((e.safe / e.total) * 100) }))
      .sort((a, b) => b.pct - a.pct || b.total - a.total)[0];

    return {
      total, safe, improvement: by("oportunidad_mejora"), unsafe: by("comportamiento_inseguro"),
      open, closed, overdue, monthCount, pendingFollowups, ambassadors,
      improvementsClosed,
      improvementClosureRate: improvements.length ? Math.round((improvementsClosed / improvements.length) * 100) : 0,
      topAreaName: topArea?.area ?? "—",
      topAreaCount: topArea?.total ?? 0,
      topSafeName: topSafe?.area ?? "—",
      topSafePct: topSafe?.pct ?? 0,
      safeIndex: total ? Math.round((safe / total) * 100) : 0,
      closureRate: total ? Math.round((closed / total) * 100) : 0,
    };
  }, [filtered, areas]);

  // Detalle interactivo de cada tarjeta de indicadores
  const [indicatorModal, setIndicatorModal] = useState<
    | { title: string; records: Observation[]; summary?: ReactNode; showStateFilter?: boolean }
    | null
  >(null);

  const openIndicator = (key: string) => {
    const now = new Date();
    const ymNow = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const byCat = (c: Category) => filtered.filter((o) => o.category === c);
    const inArea = (name: string) => filtered.filter((o) => areaLabel(o) === name);

    if (key === "safe") {
      setIndicatorModal({ title: "Detalle de comportamientos seguros", records: byCat("comportamiento_seguro") });
    } else if (key === "improvement") {
      setIndicatorModal({ title: "Detalle de oportunidades de mejora", records: byCat("oportunidad_mejora") });
    } else if (key === "unsafe") {
      const recs = byCat("comportamiento_inseguro");
      const critical = recs.filter((o) => o.risk_level === "critico").length;
      setIndicatorModal({
        title: "Detalle de comportamientos inseguros",
        records: recs,
        summary: (
          <p className="text-xs text-muted-foreground">
            {critical} de {recs.length} registros son de riesgo crítico (columna "Riesgo").
          </p>
        ),
      });
    } else if (key === "month") {
      setIndicatorModal({
        title: "Observaciones del mes",
        records: filtered.filter((o) => (o.observation_date ?? "").startsWith(ymNow)),
      });
    } else if (key === "topArea") {
      const recs = inArea(indicators.topAreaName);
      const s = recs.filter((o) => o.category === "comportamiento_seguro").length;
      const m = recs.filter((o) => o.category === "oportunidad_mejora").length;
      const i = recs.filter((o) => o.category === "comportamiento_inseguro").length;
      setIndicatorModal({
        title: `Área con mayor participación: ${indicators.topAreaName}`,
        records: recs,
        summary: (
          <p className="text-xs text-muted-foreground">
            {recs.length} registros en total · {s} seguros · {m} oportunidades de mejora · {i} inseguros
          </p>
        ),
      });
    } else if (key === "topSafe") {
      const recs = inArea(indicators.topSafeName);
      const s = recs.filter((o) => o.category === "comportamiento_seguro").length;
      const m = recs.filter((o) => o.category === "oportunidad_mejora").length;
      const i = recs.filter((o) => o.category === "comportamiento_inseguro").length;
      const pct = recs.length ? Math.round((s / recs.length) * 100) : 0;
      setIndicatorModal({
        title: `Área con mayor índice seguro: ${indicators.topSafeName}`,
        records: recs,
        summary: (
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">
              {pct}% de comportamientos seguros · {recs.length} observaciones ({s} seguras, {m} de mejora, {i} inseguras)
            </p>
            {recs.length < 5 && (
              <p className="text-xs text-[hsl(var(--warning))]">
                Muestra baja ({recs.length} {recs.length === 1 ? "observación" : "observaciones"}): interpreta el porcentaje con cautela, no es una medida absoluta de seguridad.
              </p>
            )}
          </div>
        ),
      });
    } else if (key === "closure") {
      const counts = { pendiente: 0, en_proceso: 0, cerrado: 0, vencido: 0 };
      filtered.forEach((o) => { counts[actionStatus(o).key] += 1; });
      setIndicatorModal({
        title: "Cumplimiento de acciones",
        records: filtered,
        summary: (
          <p className="text-xs text-muted-foreground">
            {indicators.closureRate}% cerrado sobre {filtered.length} registros · {counts.pendiente} pendientes · {counts.en_proceso} en proceso · {counts.cerrado} cerrados · {counts.vencido} vencidos
          </p>
        ),
      });
    } else if (key === "closed") {
      const recs = filtered.filter((o) => o.status === "cerrada");
      const withAction = recs.filter((o) => hasAction(o)).length;
      setIndicatorModal({
        title: "Registros cerrados",
        records: recs,
        summary: (
          <p className="text-xs text-muted-foreground">
            {withAction} cerrados con acción de seguimiento completada · {recs.length - withAction} cerrados sin seguimiento requerido
          </p>
        ),
      });
    }
  };

  const monthlyData = useMemo(() => {
    const year = new Date().getFullYear();
    return MONTHS.map((m, i) => {
      const rows = filtered.filter((o) => {
        const d = new Date(o.observation_date + "T00:00:00");
        return d.getFullYear() === year && d.getMonth() === i;
      });
      return {
        mes: m,
        Seguro: rows.filter((r) => r.category === "comportamiento_seguro").length,
        Mejora: rows.filter((r) => r.category === "oportunidad_mejora").length,
        Inseguro: rows.filter((r) => r.category === "comportamiento_inseguro").length,
      };
    });
  }, [filtered]);

  const areaData = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((o) => {
      const name = o.hotel_area ?? areas.find((a) => a.id === o.area_id)?.name ?? "Sin área";
      map.set(name, (map.get(name) ?? 0) + 1);
    });
    return Array.from(map, ([area, total]) => ({ area, total })).sort((a, b) => b.total - a.total);
  }, [filtered, areas]);

  // Evolución: últimos 6 meses (total y por categoría)
  const evolutionData = useMemo(() => {
    const now = new Date();
    const out: { mes: string; Preventivas: number; Seguros: number; Mejora: number; Inseguros: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const rows = filtered.filter((o) => (o.observation_date ?? "").startsWith(ym));
      out.push({
        mes: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
        Preventivas: rows.length,
        Seguros: rows.filter((r) => r.category === "comportamiento_seguro").length,
        Mejora: rows.filter((r) => r.category === "oportunidad_mejora").length,
        Inseguros: rows.filter((r) => r.category === "comportamiento_inseguro").length,
      });
    }
    return out;
  }, [filtered]);

  // Barras apiladas por área y categoría
  const areaStackData = useMemo(() => {
    const map = new Map<string, { area: string; Seguro: number; Mejora: number; Inseguro: number }>();
    filtered.forEach((o) => {
      const name = o.hotel_area ?? areas.find((a) => a.id === o.area_id)?.name ?? "Sin área";
      const s = map.get(name) ?? { area: name, Seguro: 0, Mejora: 0, Inseguro: 0 };
      if (o.category === "comportamiento_seguro") s.Seguro += 1;
      else if (o.category === "oportunidad_mejora") s.Mejora += 1;
      else s.Inseguro += 1;
      map.set(name, s);
    });
    return Array.from(map.values())
      .sort((a, b) => (b.Seguro + b.Mejora + b.Inseguro) - (a.Seguro + a.Mejora + a.Inseguro))
      .slice(0, 8);
  }, [filtered, areas]);

  // Código visible por registro (OC-AAAA-#### según orden cronológico)
  const codeOf = useMemo(() => {
    const sorted = [...filtered].sort((a, b) =>
      (a.observation_date + (a.created_at ?? "")).localeCompare(b.observation_date + (b.created_at ?? "")));
    const m = new Map<string, string>();
    sorted.forEach((o, i) => {
      const year = (o.observation_date ?? "").slice(0, 4) || new Date().getFullYear();
      m.set(o.id, `OC-${year}-${String(i + 1).padStart(4, "0")}`);
    });
    return m;
  }, [filtered]);

  const recentObs = useMemo(
    () => [...filtered].sort((a, b) =>
      (b.observation_date + (b.created_at ?? "")).localeCompare(a.observation_date + (a.created_at ?? ""))).slice(0, 5),
    [filtered],
  );

  const ambassadorList = useMemo(
    () => filtered.filter((o) => o.is_ambassador)
      .sort((a, b) => (b.ambassador_at ?? "").localeCompare(a.ambassador_at ?? "")).slice(0, 6),
    [filtered],
  );

  const riskData = useMemo(() =>
    (Object.keys(RISK_META) as RiskLevel[]).map((r) => ({
      name: RISK_META[r].label,
      value: filtered.filter((o) => o.risk_level === r).length,
    })).filter((d) => d.value > 0), [filtered]);

  const RISK_COLORS = ["hsl(var(--success))", "hsl(var(--warning))", "hsl(var(--destructive)/0.65)", "hsl(var(--destructive))"];

  // Peligros identificados
  const hazardData = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((o) => { if (o.hazard) map.set(o.hazard, (map.get(o.hazard) ?? 0) + 1); });
    return Array.from(map, ([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total);
  }, [filtered]);

  // Riesgos asociados (texto libre, top 8)
  const riskAssocData = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((o) => {
      const r = o.associated_risk?.trim();
      if (r) map.set(r, (map.get(r) ?? 0) + 1);
    });
    return Array.from(map, ([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total).slice(0, 8);
  }, [filtered]);

  // Momentos Seguros por observador
  const observerData = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((o) => {
      const n = o.observer_name ?? "Sin observador";
      map.set(n, (map.get(n) ?? 0) + 1);
    });
    return Array.from(map, ([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total).slice(0, 8);
  }, [filtered]);

  // Acciones de mejora por estado (con vencimiento automático)
  const actionStatusData = useMemo(() => {
    const counts = { pendiente: 0, en_proceso: 0, cerrado: 0, vencido: 0 };
    filtered.filter(hasAction).forEach((o) => { counts[actionStatus(o).key] += 1; });
    return [
      { name: "Pendientes", total: counts.pendiente, fill: "hsl(var(--muted-foreground))" },
      { name: "En proceso", total: counts.en_proceso, fill: "hsl(var(--primary))" },
      { name: "Cerradas", total: counts.cerrado, fill: "#5E8C5B" },
      { name: "Vencidas", total: counts.vencido, fill: "#DE613E" },
    ];
  }, [filtered]);

  const canEdit = (o: Observation) =>
    isSuperAdmin || o.created_by === user?.id || o.observer_user_id === user?.id || o.followup_responsible_user_id === user?.id;

  const openNew = () => {
    const me = profiles.find((p) => p.id === user?.id);
    setEditing(null);
    setForm({ ...emptyForm(), observer_user_id: user?.id ?? null, observer_name: me?.name ?? null });
    setDialogOpen(true);
  };

  const openEdit = (o: Observation) => {
    setEditing(o);
    setForm({ ...o });
    setDialogOpen(true);
  };

  const setField = (k: keyof Observation, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const toggleFactor = (factor: string) => {
    const current = form.contributing_factors ?? [];
    setField("contributing_factors", current.includes(factor)
      ? current.filter((f) => f !== factor)
      : [...current, factor]);
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        if (file.size > 10 * 1024 * 1024) { toast.error(`${file.name} supera 10 MB`); continue; }
        const ok = /^(image\/|video\/|application\/pdf)/.test(file.type);
        if (!ok) { toast.error(`${file.name}: formato no permitido`); continue; }
        const path = `momento-seguro/${user?.id ?? "anon"}/${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
        const { error } = await supabase.storage.from("evidencias").upload(path, file);
        if (error) { toast.error(`No se pudo subir ${file.name}`); continue; }
        uploaded.push(path);
      }
      if (uploaded.length) {
        setField("evidence_urls", [...(form.evidence_urls ?? []), ...uploaded]);
        toast.success(`${uploaded.length} archivo(s) adjuntado(s)`);
      }
    } finally {
      setUploading(false);
    }
  };

  const downloadEvidence = async (path: string) => {
    const { data, error } = await supabase.storage.from("evidencias").download(path);
    if (error || !data) { toast.error("No se pudo descargar la evidencia"); return; }
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url; a.download = path.split("/").pop() || "evidencia";
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  };

  const validate = () => {
    if (!form.observation_date) return "La fecha es obligatoria";
    if (!form.hotel_area) return "Selecciona el área del hotel";
    if (!form.observed_name?.trim() && !form.observed_user_id) return "Indica el colaborador observado";
    if (!form.observation_type) return "Indica qué observaste (comportamiento, condición o ambos)";
    if (!form.category) return "Selecciona el resultado de la observación";
    if (!form.description?.trim() || form.description.trim().length < 15)
      return "La descripción debe tener al menos 15 caracteres";
    if (!form.risk_level) return "Selecciona el nivel de riesgo";
    if (form.followup_required && !form.followup_due_date)
      return "Indica la fecha compromiso del seguimiento";
    if (form.followup_required && !form.followup_responsible_user_id)
      return "Indica el responsable del seguimiento";
    if ((form.description ?? "").length > 4000) return "La descripción es demasiado larga";
    return null;
  };

  const save = async () => {
    const err = validate();
    if (err) { toast.error(err); return; }
    setSaving(true);
    try {
      const observedName = form.observed_user_id
        ? profiles.find((p) => p.id === form.observed_user_id)?.name ?? form.observed_name
        : form.observed_name;
      const payload: any = {
        observation_date: form.observation_date,
        observation_time: form.observation_time || null,
        area_id: form.area_id ?? null,
        hotel_area: form.hotel_area ?? null,
        process: form.process?.trim() || null,
        subarea_id: form.subarea_id || null,
        location: form.location?.trim() || null,
        observer_user_id: form.observer_user_id || user?.id || null,
        observer_name: form.observer_name?.trim() || profiles.find((p) => p.id === user?.id)?.name || null,
        observed_user_id: form.observed_user_id || null,
        observed_name: observedName?.trim() || null,
        observed_document: form.observed_document?.trim() || null,
        observed_position: form.observed_position?.trim() || null,
        category: form.category,
        observation_type: form.observation_type || null,
        activity_observed: form.activity_observed?.trim() || null,
        behavior_category: form.behavior_category || null,
        description: form.description?.trim(),
        contributing_factors: form.contributing_factors ?? [],
        hazard: form.hazard || null,
        associated_risk: form.associated_risk?.trim() || null,
        risk_level: form.risk_level,
        intervention_options: form.intervention_options ?? [],
        intervention_comments: form.intervention_comments?.trim() || null,
        action_required: form.action_required?.trim() || null,
        evidence_urls: form.evidence_urls ?? [],
        immediate_actions: form.immediate_actions?.trim() || null,
        followup_required: !!form.followup_required,
        followup_responsible_user_id: form.followup_responsible_user_id || null,
        followup_due_date: form.followup_due_date || null,
        followup_notes: form.followup_notes?.trim() || null,
        status: form.status ?? "abierta",
        closed_at: form.status === "cerrada" ? (editing?.closed_at ?? new Date().toISOString()) : null,
        signature_observer: form.signature_observer || null,
        signature_observed: form.signature_observed || null,
      };
      if (editing) {
        const { error } = await (supabase as any)
          .from("safe_moment_observations").update(payload).eq("id", editing.id);
        if (error) throw error;
        toast.success("Momento Seguro actualizado");
      } else {
        const { error } = await (supabase as any)
          .from("safe_moment_observations").insert({ ...payload, created_by: user?.id ?? null });
        if (error) throw error;
        toast.success(SUCCESS_MESSAGE, { duration: 8000 });
      }
      qc.invalidateQueries({ queryKey: ["safe_moment_observations"] });
      qc.invalidateQueries({ queryKey: ["safe_moment_history"] });
      setDialogOpen(false);
      setEditing(null);
      setForm(emptyForm());
    } catch (e: any) {
      toast.error(e?.message ?? "No se pudo guardar la observación");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    const { error } = await (supabase as any)
      .from("safe_moment_observations").delete().eq("id", toDelete.id);
    if (error) { toast.error("No se pudo eliminar"); return; }
    toast.success("Momento Seguro eliminado");
    qc.invalidateQueries({ queryKey: ["safe_moment_observations"] });
    qc.invalidateQueries({ queryKey: ["safe_moment_history"] });
    setToDelete(null);
  };

  const subareaName = (id: string | null) => subareas.find((s) => s.id === id)?.name ?? "";
  const profileName = (id: string | null) => profiles.find((p) => p.id === id)?.name ?? "—";

  // Reconocimiento positivo: Embajador Misión CerOSH
  const toggleAmbassador = async (o: Observation) => {
    const next = !o.is_ambassador;
    const { error } = await (supabase as any)
      .from("safe_moment_observations")
      .update({ is_ambassador: next, ambassador_at: next ? new Date().toISOString() : null })
      .eq("id", o.id);
    if (error) { toast.error("No se pudo registrar el reconocimiento"); return; }
    toast.success(next
      ? `🏆 ${o.observed_name ?? "El colaborador"} fue reconocido como Embajador Misión CerOSH`
      : "Reconocimiento retirado");
    qc.invalidateQueries({ queryKey: ["safe_moment_observations"] });
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-border bg-card shadow-sm p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={misionLogo.url}
              alt="Logo Misión CerOSH"
              className="h-14 w-14 sm:h-16 sm:w-16 rounded-xl object-contain bg-background p-1 border border-border shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-2xl sm:text-3xl font-display leading-tight">Momento Seguro</h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">{MISION_CEROSH_SUBTITLE}</p>
              <p className="text-sm font-medium mt-2">“{MISION_CEROSH_TAGLINE}”</p>
            </div>
          </div>
          <Button onClick={openNew} className="w-full sm:w-auto rounded-xl">
            <Plus className="h-4 w-4 mr-2" /> Nuevo Momento Seguro
          </Button>
        </div>
      </header>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="w-full sm:w-auto overflow-x-auto">
          <TabsTrigger value="observaciones"><ClipboardList className="h-4 w-4 mr-1.5" />Observaciones</TabsTrigger>
          <TabsTrigger value="indicadores"><BarChart3 className="h-4 w-4 mr-1.5" />Indicadores</TabsTrigger>
          <TabsTrigger value="historial"><History className="h-4 w-4 mr-1.5" />Historial</TabsTrigger>
        </TabsList>

        {/* OBSERVACIONES */}
        <TabsContent value="observaciones" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Filter className="h-4 w-4" /> Filtros
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="relative sm:col-span-2 lg:col-span-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input className="pl-8" placeholder="Buscar..." value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
              </div>
              <SearchableSelect options={[{ value: NONE, label: "Todas las áreas" }, ...areaOptions]}
                value={fArea} onValueChange={(v) => { setFArea(v); setPage(1); }} placeholder="Área" />
              <SearchableSelect
                options={[{ value: NONE, label: "Todas las categorías" },
                  ...(Object.keys(CATEGORY_META) as Category[]).map((c) => ({ value: c, label: CATEGORY_META[c].label }))]}
                value={fCategory} onValueChange={(v) => { setFCategory(v); setPage(1); }} placeholder="Categoría" />
              <SearchableSelect
                options={[{ value: NONE, label: "Todos los riesgos" },
                  ...(Object.keys(RISK_META) as RiskLevel[]).map((r) => ({ value: r, label: RISK_META[r].label }))]}
                value={fRisk} onValueChange={(v) => { setFRisk(v); setPage(1); }} placeholder="Nivel de riesgo" />
              <SearchableSelect
                options={[{ value: NONE, label: "Todos los estados" },
                  ...(Object.keys(STATUS_META) as Status[]).map((s) => ({ value: s, label: STATUS_META[s].label }))]}
                value={fStatus} onValueChange={(v) => { setFStatus(v); setPage(1); }} placeholder="Estado" />
              <SearchableSelect
                options={[{ value: NONE, label: "Todos los peligros" }, ...HAZARDS.map((h) => ({ value: h, label: h }))]}
                value={fHazard} onValueChange={(v) => { setFHazard(v); setPage(1); }} placeholder="Peligro" />
              <SearchableSelect
                options={[{ value: NONE, label: "Todos los tipos" }, ...OBS_TYPES]}
                value={fObsType} onValueChange={(v) => { setFObsType(v); setPage(1); }} placeholder="Tipo de observación" />
              <SearchableSelect
                options={[{ value: NONE, label: "Todos los colaboradores" }, ...collaboratorOptions]}
                value={fCollaborator} onValueChange={(v) => { setFCollaborator(v); setPage(1); }}
                placeholder="Colaborador observado" searchPlaceholder="Buscar colaborador..." />
              <SearchableSelect
                options={[{ value: NONE, label: "Todos los observadores" }, ...profileOptions]}
                value={fObserver} onValueChange={(v) => { setFObserver(v); setPage(1); }} placeholder="Observador" />
              <div className="grid grid-cols-2 gap-2 sm:col-span-2">
                <div>
                  <Label className="text-xs">Desde</Label>
                  <Input type="date" value={fFrom} onChange={(e) => { setFFrom(e.target.value); setPage(1); }} />
                </div>
                <div>
                  <Label className="text-xs">Hasta</Label>
                  <Input type="date" value={fTo} onChange={(e) => { setFTo(e.target.value); setPage(1); }} />
                </div>
              </div>
              <div className="flex items-end">
                <Button variant="outline" onClick={resetFilters} className="w-full">
                  <X className="h-4 w-4 mr-1.5" /> Limpiar filtros
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              { label: "Momentos Seguros registrados", value: indicators.total, icon: ClipboardList, hint: "Registrados" },
              { label: "Comportamientos seguros", value: indicators.safe, icon: ShieldCheck, hint: `${indicators.safeIndex}% del total` },
              { label: "Oportunidades de mejora", value: indicators.improvement, icon: Lightbulb },
              { label: "Comportamientos inseguros", value: indicators.unsafe, icon: AlertTriangle },
              { label: "Observaciones del mes", value: indicators.monthCount, icon: CalendarDays },
              { label: "Área con mayor participación", value: indicators.topAreaName, icon: Building2, hint: `${indicators.topAreaCount} registros`, small: true },
              { label: "% de comportamientos seguros", value: `${indicators.safeIndex}%`, icon: HeartHandshake, hint: "Del total registrado" },
              { label: "Seguimientos pendientes", value: indicators.pendingFollowups, icon: Timer, hint: `${indicators.overdue} vencidos` },
              { label: "Seguimientos vencidos", value: indicators.overdue, icon: Timer, hint: "Fecha compromiso superada" },
              { label: "Oportunidades cerradas", value: indicators.improvementsClosed, icon: CheckCircle2, hint: `${indicators.improvementClosureRate}% de cierre` },
            ].map((k) => {
              const Icon = k.icon;
              return (
                <Card key={k.label} className="rounded-2xl border-border shadow-sm hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs text-muted-foreground leading-tight">{k.label}</p>
                      <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                    </div>
                    <p className={`${k.small ? "text-base sm:text-lg" : "text-2xl"} font-semibold mt-1.5 truncate`}>{k.value}</p>
                    {k.hint && <p className="text-[11px] text-muted-foreground mt-0.5 truncate">{k.hint}</p>}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {indicators.ambassadors > 0 && (
            <Card className="rounded-2xl border-border bg-muted/40 shadow-sm">
              <CardContent className="p-4 flex items-center gap-3">
                <Trophy className="h-5 w-5 text-[hsl(var(--warning))]" />
                <p className="text-sm">
                  <span className="font-semibold">{indicators.ambassadors}</span> reconocimientos Embajador Misión CerOSH otorgados.
                </p>
              </CardContent>
            </Card>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin mr-2" /> Cargando observaciones...
            </div>
          ) : pageItems.length === 0 ? (
            <Card><CardContent className="py-12 text-center text-muted-foreground">
              No hay observaciones con los filtros seleccionados.
            </CardContent></Card>
          ) : (
            <div className="space-y-3">
              {pageItems.map((o) => {
                const CatIcon = CATEGORY_META[o.category]?.icon ?? ShieldCheck;
                return (
                  <Card key={o.id} className="overflow-hidden rounded-2xl border-border shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-4 sm:p-5 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge className={`${CATEGORY_META[o.category]?.chip} border-0`}>
                              <CatIcon className="h-3 w-3 mr-1" />{CATEGORY_META[o.category]?.label}
                            </Badge>
                            <Badge className={`${RISK_META[o.risk_level]?.chip} border-0`}>Riesgo {RISK_META[o.risk_level]?.label}</Badge>
                            {showStatusBadge(o) && <Badge className={`${STATUS_META[o.status]?.chip} border-0`}>{STATUS_META[o.status]?.label}</Badge>}
                            {o.is_ambassador && (
                              <Badge className="border-0 bg-[hsl(var(--warning)/0.18)] text-[hsl(var(--warning))]">
                                <Trophy className="h-3 w-3 mr-1" />Embajador Misión CerOSH
                              </Badge>
                            )}
                          </div>
                          <p className="mt-2 font-medium">{o.observed_name ?? "Sin colaborador"}{o.observed_position ? ` · ${o.observed_position}` : ""}</p>
                          <p className="text-xs text-muted-foreground">
                            {o.observation_date}{o.observation_time ? ` ${o.observation_time}` : ""} · {areaLabel(o)}
                            {o.subarea_id ? ` / ${subareaName(o.subarea_id)}` : ""}{o.location ? ` · ${o.location}` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          {o.category === "comportamiento_seguro" && canEdit(o) && (
                            <Button
                              variant={o.is_ambassador ? "secondary" : "outline"}
                              size="sm"
                              className="rounded-xl h-8 text-xs"
                              onClick={() => toggleAmbassador(o)}
                            >
                              <Trophy className="h-3.5 w-3.5 mr-1.5" />
                              {o.is_ambassador ? "Reconocido" : "Embajador Misión CerOSH"}
                            </Button>
                          )}
                          <Button variant="ghost" size="icon" onClick={() => setDetail(o)} title="Ver detalle">
                            <Search className="h-4 w-4" />
                          </Button>
                          {canEdit(o) && (
                            <Button variant="ghost" size="icon" onClick={() => openEdit(o)} title="Editar">
                              <Pencil className="h-4 w-4" />
                            </Button>
                          )}
                          {(isSuperAdmin || o.created_by === user?.id) && (
                            <Button variant="ghost" size="icon" onClick={() => setToDelete(o)} title="Eliminar">
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                        </div>
                      </div>

                      <p className="text-sm whitespace-pre-wrap">{o.description}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-xs text-muted-foreground">
                        {o.process && <p><span className="font-medium text-foreground">Proceso:</span> {o.process}</p>}
                        {o.activity_observed && <p><span className="font-medium text-foreground">Actividad:</span> {o.activity_observed}</p>}
                        {o.observation_type && <p><span className="font-medium text-foreground">Tipo de observación:</span> {obsTypeLabel(o.observation_type)}</p>}
                        {o.behavior_category && <p><span className="font-medium text-foreground">Categoría:</span> {o.behavior_category}</p>}
                        {o.hazard && <p><span className="font-medium text-foreground">Peligro:</span> {o.hazard}</p>}
                        {o.associated_risk && <p><span className="font-medium text-foreground">Riesgo asociado:</span> {o.associated_risk}</p>}
                        {!!o.contributing_factors?.length && (
                          <p className="sm:col-span-2"><span className="font-medium text-foreground">Factores:</span> {o.contributing_factors.join(", ")}</p>
                        )}
                        {!!o.intervention_options?.length && (
                          <p className="sm:col-span-2"><span className="font-medium text-foreground">Intervención:</span> {o.intervention_options.join(", ")}</p>
                        )}
                        {o.immediate_actions && <p className="sm:col-span-2"><span className="font-medium text-foreground">Acción inmediata:</span> {o.immediate_actions}</p>}
                        {o.action_required && <p className="sm:col-span-2"><span className="font-medium text-foreground">Acción requerida:</span> {o.action_required}</p>}
                        {hasAction(o) && (
                          <p className="sm:col-span-2 flex items-center gap-2 flex-wrap">
                            <span><span className="font-medium text-foreground">Seguimiento:</span> {profileName(o.followup_responsible_user_id)}
                            {o.followup_due_date ? ` · vence ${o.followup_due_date}` : ""}</span>
                            {showFollowupBadge(o) && <Badge className={`${actionStatus(o).chip} border-0`}>{actionStatus(o).label}</Badge>}
                          </p>
                        )}
                        <p><span className="font-medium text-foreground">Observador:</span> {o.observer_name ?? profileName(o.observer_user_id)}</p>
                      </div>

                      {!!o.evidence_urls?.length && (
                        <div className="flex flex-wrap gap-2">
                          {o.evidence_urls.map((p) => (
                            <Button key={p} variant="outline" size="sm" className="h-7 text-xs" onClick={() => downloadEvidence(p)}>
                              <Download className="h-3 w-3 mr-1" />{p.split("/").pop()?.slice(0, 22)}
                            </Button>
                          ))}
                        </div>
                      )}

                      {(o.signature_observer || o.signature_observed) && (
                        <div className="flex flex-wrap gap-4 pt-2 border-t border-border">
                          {o.signature_observer && (
                            <div><p className="text-[11px] text-muted-foreground mb-1">Firma observador</p>
                              <img src={o.signature_observer} alt="Firma del observador" className="h-12 bg-background rounded border border-border" /></div>
                          )}
                          {o.signature_observed && (
                            <div><p className="text-[11px] text-muted-foreground mb-1">Firma colaborador</p>
                              <img src={o.signature_observed} alt="Firma del colaborador observado" className="h-12 bg-background rounded border border-border" /></div>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}

              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <p className="text-xs text-muted-foreground">Página {page} de {totalPages} · {filtered.length} registros</p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Anterior</Button>
                    <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)}>Siguiente</Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        {/* INDICADORES */}
        <TabsContent value="indicadores" className="space-y-6">
          {/* INDICADORES CLAVE */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Indicadores clave</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {[
                { key: "safe", label: "Comportamientos seguros", value: indicators.safe, hint: `${indicators.safeIndex}% del total registrado`, icon: CheckCircle2, tint: "bg-success/15 text-success" },
                { key: "improvement", label: "Oportunidades de mejora", value: indicators.improvement, hint: "Prácticas mejorables detectadas", icon: Lightbulb, tint: "bg-warning/15 text-warning" },
                { key: "unsafe", label: "Comportamientos inseguros", value: indicators.unsafe, hint: `${filtered.filter((o) => o.risk_level === "critico").length} de riesgo crítico`, icon: ShieldCheck, tint: "bg-destructive/10 text-destructive" },
                { key: "month", label: "Observaciones del mes", value: indicators.monthCount, hint: "Registradas en el mes en curso", icon: ClipboardList, tint: "bg-primary/10 text-primary" },
                { key: "topArea", label: indicators.topAreaName, value: null, bigLabel: true, hint: `${indicators.topAreaCount} registros`, icon: MapPin, tint: "bg-primary/10 text-primary", caption: "Área con mayor participación" },
                { key: "topSafe", label: indicators.topSafeName, value: null, bigLabel: true, hint: `${indicators.topSafePct}% de comportamientos seguros`, icon: Sparkles, tint: "bg-success/15 text-success", caption: "Área con mayor índice seguro" },
                { key: "closure", label: "Cumplimiento de acciones", value: `${indicators.closureRate}%`, hint: "Acciones inmediatas completadas", icon: TrendingUp, tint: "bg-warning/15 text-warning" },
                { key: "closed", label: "Registros cerrados", value: indicators.closed, hint: `${indicators.open} en gestión`, icon: BarChart3, tint: "bg-primary/10 text-primary" },
              ].map((k: any) => (
                <Card
                  key={k.key}
                  role="button"
                  tabIndex={0}
                  onClick={() => openIndicator(k.key)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openIndicator(k.key); } }}
                  className="rounded-2xl shadow-sm cursor-pointer transition-all hover:shadow-md hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <CardContent className="p-5 space-y-2">
                    <div className="flex items-start justify-between">
                      <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${k.tint}`}>
                        <k.icon className="h-4.5 w-4.5" />
                      </div>
                      <span className="flex items-center gap-0.5 text-[11px] text-muted-foreground">
                        Ver detalle <ChevronRight className="h-3 w-3" />
                      </span>
                    </div>
                    {k.bigLabel ? (
                      <p className="text-xl font-semibold leading-tight truncate">{k.label}</p>
                    ) : (
                      <p className="text-3xl font-semibold">{k.value}</p>
                    )}
                    <div>
                      <p className="text-sm font-medium">{k.bigLabel ? k.caption : k.label}</p>
                      <p className="text-xs text-muted-foreground">{k.hint}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* DESEMPEÑO DEL MES */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Desempeño del mes</h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><Target className="h-4 w-4 text-primary" />Meta del mes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex items-end justify-between">
                    <p className="text-3xl font-semibold">{indicators.monthCount}<span className="text-base text-muted-foreground font-normal">/{MONTH_GOAL}</span></p>
                    <Badge variant="secondary">{Math.min(100, Math.round((indicators.monthCount / MONTH_GOAL) * 100))}%</Badge>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-success rounded-full transition-all" style={{ width: `${Math.min(100, (indicators.monthCount / MONTH_GOAL) * 100)}%` }} />
                  </div>
                  <p className="text-xs text-muted-foreground">Faltan {Math.max(0, MONTH_GOAL - indicators.monthCount)} Momentos Seguros para la meta.</p>
                  <div className="space-y-3 pt-2 border-t border-border">
                    <div>
                      <div className="flex justify-between text-xs mb-1"><span className="text-muted-foreground">Índice de seguridad</span><span className="font-medium">{indicators.safeIndex}%</span></div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden"><div className="h-full bg-success" style={{ width: `${indicators.safeIndex}%` }} /></div>
                    </div>
                    <div>
                      <div className="flex justify-between text-xs mb-1"><span className="text-muted-foreground">Acciones inmediatas</span><span className="font-medium">{indicators.closureRate}%</span></div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden"><div className="h-full bg-success" style={{ width: `${indicators.closureRate}%` }} /></div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card className="rounded-2xl shadow-sm lg:col-span-2">
                <CardHeader className="pb-0"><CardTitle className="text-sm">Distribución del comportamiento</CardTitle></CardHeader>
                <CardContent className="h-72">
                  {indicators.total === 0 ? (
                    <p className="text-sm text-muted-foreground text-center pt-24">Sin datos suficientes todavía</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={[
                            { name: "Seguros", value: indicators.safe },
                            { name: "Oportunidades", value: indicators.improvement },
                            { name: "Inseguros", value: indicators.unsafe },
                          ].filter((d) => d.value > 0)}
                          dataKey="value" nameKey="name" innerRadius={75} outerRadius={105}
                          paddingAngle={4} cornerRadius={6} strokeWidth={0}
                        >
                          <Cell fill="#5E8C5B" />
                          <Cell fill="#E59514" />
                          <Cell fill="#DE613E" />
                        </Pie>
                        <Tooltip />
                        <Legend />
                        <text x="50%" y="46%" textAnchor="middle" dominantBaseline="middle" className="fill-foreground" style={{ fontSize: 28, fontWeight: 700 }}>
                          {indicators.safeIndex}%
                        </text>
                        <text x="50%" y="56%" textAnchor="middle" dominantBaseline="middle" className="fill-muted-foreground" style={{ fontSize: 12 }}>
                          seguro
                        </text>
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </div>
          </section>

          {/* EVOLUCIÓN */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Evolución</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="pb-0"><CardTitle className="text-sm">Momentos Seguros por mes</CardTitle></CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={evolutionData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.25} vertical={false} />
                      <XAxis dataKey="mes" fontSize={11} />
                      <YAxis allowDecimals={false} fontSize={11} />
                      <Tooltip />
                      <Area type="monotone" dataKey="Preventivas" stroke="hsl(var(--primary))" fill="hsl(var(--primary)/0.12)" strokeWidth={2.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="pb-0"><CardTitle className="text-sm">Tendencia por categoría</CardTitle></CardHeader>
                <CardContent className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={evolutionData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.25} vertical={false} />
                      <XAxis dataKey="mes" fontSize={11} />
                      <YAxis allowDecimals={false} fontSize={11} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="Preventivas" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} />
                      <Line type="monotone" dataKey="Seguros" stroke="#5E8C5B" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="Mejora" stroke="#E59514" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="Inseguros" stroke="#DE613E" strokeWidth={2} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* ANÁLISIS POR ÁREA */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Análisis por área</h3>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card className="rounded-2xl shadow-sm lg:col-span-2">
                <CardHeader className="pb-0"><CardTitle className="text-sm">Observaciones por área</CardTitle></CardHeader>
                <CardContent className="h-72">
                  {areaStackData.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center pt-24">Sin datos</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={areaStackData} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.25} horizontal={false} />
                        <XAxis type="number" allowDecimals={false} fontSize={11} />
                        <YAxis type="category" dataKey="area" width={140} fontSize={11} />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="Seguro" stackId="a" fill="#5E8C5B" radius={[0, 0, 0, 0]} barSize={18} />
                        <Bar dataKey="Mejora" stackId="a" fill="#E59514" barSize={18} />
                        <Bar dataKey="Inseguro" stackId="a" fill="#DE613E" radius={[0, 6, 6, 0]} barSize={18} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm flex items-center gap-2"><Trophy className="h-4 w-4 text-warning" />Ranking preventivo</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {areaData.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-10">Sin datos suficientes todavía</p>
                  ) : areaData.slice(0, 6).map((a, i) => (
                    <div key={a.area} className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`h-6 w-6 rounded-full text-xs font-semibold flex items-center justify-center ${i === 0 ? "bg-warning/20 text-warning" : "bg-muted text-muted-foreground"}`}>{i + 1}</span>
                          <span className="text-sm font-medium truncate">{a.area}</span>
                        </div>
                        <span className="text-sm font-semibold">{a.total}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden ml-8">
                        <div className="h-full bg-success rounded-full" style={{ width: `${Math.round((a.total / (areaData[0]?.total || 1)) * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </section>

          {/* PELIGROS Y RIESGOS */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Peligros y riesgos</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="pb-0"><CardTitle className="text-sm">Peligros identificados</CardTitle></CardHeader>
                <CardContent className="h-64">
                  {hazardData.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center pt-24">Sin datos</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={hazardData} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.25} horizontal={false} />
                        <XAxis type="number" allowDecimals={false} fontSize={11} />
                        <YAxis type="category" dataKey="name" width={130} fontSize={11} />
                        <Tooltip />
                        <Bar dataKey="total" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} barSize={16} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="pb-0"><CardTitle className="text-sm">Riesgos asociados</CardTitle></CardHeader>
                <CardContent className="h-64">
                  {riskAssocData.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center pt-24">Sin datos</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={riskAssocData} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.25} horizontal={false} />
                        <XAxis type="number" allowDecimals={false} fontSize={11} />
                        <YAxis type="category" dataKey="name" width={150} fontSize={11} />
                        <Tooltip />
                        <Bar dataKey="total" fill="#E59514" radius={[0, 6, 6, 0]} barSize={16} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </div>
          </section>

          {/* PARTICIPACIÓN Y GESTIÓN */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Participación y gestión</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="pb-0"><CardTitle className="text-sm">Momentos Seguros por observador</CardTitle></CardHeader>
                <CardContent className="h-64">
                  {observerData.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center pt-24">Sin datos</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={observerData} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.25} horizontal={false} />
                        <XAxis type="number" allowDecimals={false} fontSize={11} />
                        <YAxis type="category" dataKey="name" width={150} fontSize={11} />
                        <Tooltip />
                        <Bar dataKey="total" fill="#5E8C5B" radius={[0, 6, 6, 0]} barSize={16} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="pb-0"><CardTitle className="text-sm">Acciones de mejora por estado</CardTitle></CardHeader>
                <CardContent className="h-64">
                  {actionStatusData.every((d) => d.total === 0) ? (
                    <p className="text-sm text-muted-foreground text-center pt-24">Sin acciones registradas</p>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={actionStatusData}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.25} vertical={false} />
                        <XAxis dataKey="name" fontSize={11} />
                        <YAxis allowDecimals={false} fontSize={11} />
                        <Tooltip />
                        <Bar dataKey="total" radius={[6, 6, 0, 0]} barSize={42}>
                          {actionStatusData.map((d) => <Cell key={d.name} fill={d.fill} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                  <p className="text-xs text-muted-foreground text-center mt-1">
                    Cierre de oportunidades: {indicators.improvementClosureRate}% ({indicators.improvementsClosed} de {indicators.improvement})
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* EMBAJADORES */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Embajadores Misión CerOSH</h3>
            <Card className="rounded-2xl shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><Award className="h-4 w-4 text-success" />Reconocimientos otorgados</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {ambassadorList.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sin datos suficientes todavía</p>
                ) : ambassadorList.map((o) => (
                  <div key={o.id} className="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="h-9 w-9 rounded-xl bg-warning/15 text-warning flex items-center justify-center shrink-0"><Trophy className="h-4 w-4" /></span>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{o.observed_name ?? "Colaborador"}</p>
                        <p className="text-xs text-muted-foreground truncate">{areaLabel(o)} · {o.observation_date}</p>
                      </div>
                    </div>
                    <Badge className="bg-success/15 text-success border-0 shrink-0">Embajador</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>

          {/* ACTIVIDAD RECIENTE */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Actividad reciente</h3>
            <Card className="rounded-2xl shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2"><History className="h-4 w-4 text-primary" />Línea de tiempo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {recentObs.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">Sin actividad reciente</p>
                ) : recentObs.map((o, i) => {
                  const CatIcon = CATEGORY_META[o.category]?.icon ?? ShieldCheck;
                  return (
                    <div key={o.id} className="relative pl-6 pb-4 last:pb-0">
                      {i < recentObs.length - 1 && <span className="absolute left-[5px] top-4 bottom-0 w-px bg-border" />}
                      <span className="absolute left-0 top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">
                            {codeOf.get(o.id)} · {o.observed_name ?? "Colaborador"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {o.observation_date}{o.observation_time ? ` ${o.observation_time.slice(0, 5)}` : ""} · {areaLabel(o)} · Observador: {o.observer_name ?? "—"}
                          </p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Badge className={`${CATEGORY_META[o.category]?.chip} border-0`}>
                            <CatIcon className="h-3 w-3 mr-1" />{CATEGORY_META[o.category]?.label}
                          </Badge>
                          {showStatusBadge(o) && <Badge className={`${STATUS_META[o.status]?.chip} border-0`}>{STATUS_META[o.status]?.label}</Badge>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </section>

          {/* REGISTROS RECIENTES */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">Registros recientes</h3>
              <Button variant="link" size="sm" className="text-xs" onClick={() => setActiveTab("observaciones")}>Ver todos</Button>
            </div>
            <div className="space-y-3">
              {recentObs.slice(0, 3).map((o) => {
                const CatIcon = CATEGORY_META[o.category]?.icon ?? ShieldCheck;
                return (
                  <Card key={o.id} className="rounded-2xl shadow-sm">
                    <CardContent className="p-4 flex items-center justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <p className="text-sm font-semibold">{codeOf.get(o.id)} · {o.observed_name ?? "Colaborador"}</p>
                        <p className="text-xs text-muted-foreground truncate">{areaLabel(o)} · {o.observation_date} · {o.associated_risk ?? o.description}</p>
                        <div className="flex flex-wrap gap-1.5">
                          <Badge className={`${CATEGORY_META[o.category]?.chip} border-0`}>
                            <CatIcon className="h-3 w-3 mr-1" />{CATEGORY_META[o.category]?.label}
                          </Badge>
                          <Badge className={`${RISK_META[o.risk_level]?.chip} border-0`}>Riesgo {RISK_META[o.risk_level]?.label}</Badge>
                          {showStatusBadge(o) && <Badge className={`${STATUS_META[o.status]?.chip} border-0`}>{STATUS_META[o.status]?.label}</Badge>}
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="shrink-0" onClick={() => { setActiveTab("observaciones"); openEdit(o); }}>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        </TabsContent>

        {/* HISTORIAL */}
        <TabsContent value="historial" className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">Registros de Momentos Seguros</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {filtered.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">No hay registros con los filtros seleccionados.</p>
              ) : filtered.map((o) => {
                const st = actionStatus(o);
                return (
                  <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2 last:border-0">
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {codeOf.get(o.id)} · {o.observed_name ?? "Colaborador"}{o.observed_position ? ` · ${o.observed_position}` : ""}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {o.observation_date}{o.observation_time ? ` ${o.observation_time.slice(0, 5)}` : ""} · {areaLabel(o)}
                        {o.process ? ` · ${o.process}` : ""}{o.activity_observed ? ` · ${o.activity_observed}` : ""}
                        {` · ${obsTypeLabel(o.observation_type)}`}
                        {o.hazard ? ` · Peligro: ${o.hazard}` : ""}{o.associated_risk ? ` · Riesgo: ${o.associated_risk}` : ""}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        Observador: {o.observer_name ?? "—"}
                        {o.action_required ? ` · Acción: ${o.action_required}` : ""}
                        {o.followup_responsible_user_id ? ` · Responsable: ${profileName(o.followup_responsible_user_id)}` : ""}
                        {o.followup_due_date ? ` · Compromiso: ${o.followup_due_date}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {hasAction(o) && showFollowupBadge(o) && <Badge className={`${st.chip} border-0`}>{st.label}</Badge>}
                      <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setDetail(o)}>Ver detalle</Button>
                      {canEdit(o) && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => openEdit(o)}>Actualizar</Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Historial de cambios</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {history.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">Aún no hay movimientos registrados.</p>
              ) : history.map((h: any) => (
                <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-2 last:border-0">
                  <div className="min-w-0">
                    <p className="text-sm font-medium capitalize">{h.action} registro</p>
                    <p className="text-xs text-muted-foreground">{h.user_name ?? "Sistema"}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{new Date(h.created_at).toLocaleString("es-CO")}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* FORM DIALOG */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <img src={misionLogo.url} alt="" aria-hidden className="h-8 w-8 rounded-lg object-contain" />
              {editing ? "Editar Momento Seguro" : "Nuevo Momento Seguro"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* 1. Datos generales */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">1. Datos generales</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><Label>Fecha *</Label>
                  <Input type="date" value={form.observation_date ?? ""} onChange={(e) => setField("observation_date", e.target.value)} /></div>
                <div><Label>Hora</Label>
                  <Input type="time" value={form.observation_time ?? ""} onChange={(e) => setField("observation_time", e.target.value)} /></div>
                <div><Label>Área *</Label>
                  <SearchableSelect options={areaOptions} value={form.hotel_area ?? ""}
                    onValueChange={(v) => setField("hotel_area", v)} placeholder="Seleccionar área" /></div>
                <div><Label>Proceso</Label>
                  <Input maxLength={150} value={form.process ?? ""} onChange={(e) => setField("process", e.target.value)}
                    placeholder="Escribe el proceso observado" /></div>
                <div><Label>Subárea</Label>
                  <SearchableSelect options={[{ value: NONE, label: "Sin subárea" }, ...subareaOptions]}
                    value={form.subarea_id ?? NONE}
                    onValueChange={(v) => setField("subarea_id", v === NONE ? null : v)} placeholder="Seleccionar subárea" /></div>
                <div><Label>Lugar / zona</Label>
                  <Input maxLength={150} value={form.location ?? ""} onChange={(e) => setField("location", e.target.value)} placeholder="Ej. Cocina principal, Bloque B" /></div>
                <div className="sm:col-span-2"><Label>Actividad observada</Label>
                  <Input maxLength={150} value={form.activity_observed ?? ""} onChange={(e) => setField("activity_observed", e.target.value)}
                    placeholder="¿Qué actividad estaba realizando el colaborador? Ej. Limpieza de habitación, montaje de mesa" /></div>
                <div className="sm:col-span-2"><Label>Observador</Label>
                  <SearchableSelect options={profileOptions} value={form.observer_user_id ?? ""}
                    onValueChange={(v) => setField("observer_user_id", v)} placeholder="Seleccionar observador" /></div>
              </div>
            </section>

            {/* 2. Colaborador observado */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">2. Colaborador observado</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2"><Label>Colaborador *</Label>
                  <SearchableSelect options={[{ value: NONE, label: "Registrar manualmente" }, ...profileOptions]}
                    value={form.observed_user_id ?? NONE}
                    onValueChange={(v) => {
                      if (v === NONE) { setField("observed_user_id", null); return; }
                      const p = profiles.find((x) => x.id === v);
                      setField("observed_user_id", v);
                      setField("observed_name", p?.name ?? "");
                      setField("observed_position", p?.position ?? "");
                    }} placeholder="Seleccionar colaborador" /></div>
                <div><Label>Nombre</Label>
                  <Input maxLength={150} value={form.observed_name ?? ""} onChange={(e) => setField("observed_name", e.target.value)} /></div>
                <div><Label>Documento</Label>
                  <Input maxLength={30} value={form.observed_document ?? ""} onChange={(e) => setField("observed_document", e.target.value)} /></div>
                <div className="sm:col-span-2"><Label>Cargo</Label>
                  <Input maxLength={100} value={form.observed_position ?? ""} onChange={(e) => setField("observed_position", e.target.value)} /></div>
              </div>
            </section>

            {/* 3. ¿Qué observaste? */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">3. ¿Qué observaste?</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {OBS_TYPES.map((t) => {
                  const active = form.observation_type === t.value;
                  return (
                    <button key={t.value} type="button" onClick={() => setField("observation_type", t.value)}
                      className={`rounded-lg border p-3 text-left text-sm transition-colors ${active ? "border-foreground bg-muted font-medium" : "border-border hover:bg-muted/50"}`}>
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* 4. Resultado de la observación */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">4. Resultado de la observación</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(Object.keys(CATEGORY_META) as Category[]).map((c) => {
                  const Icon = CATEGORY_META[c].icon;
                  const active = form.category === c;
                  return (
                    <button key={c} type="button" onClick={() => setField("category", c)}
                      className={`rounded-lg border p-3 text-left text-sm transition-colors ${active ? "border-foreground bg-muted" : "border-border hover:bg-muted/50"}`}>
                      <Icon className="h-4 w-4 mb-1" />
                      {CATEGORY_META[c].dot} {CATEGORY_META[c].label}
                    </button>
                  );
                })}
              </div>
              <div><Label>Tipo de observación</Label>
                <SearchableSelect options={BEHAVIOR_CATEGORIES.map((b) => ({ value: b, label: b }))}
                  value={form.behavior_category ?? ""} onValueChange={(v) => setField("behavior_category", v)}
                  placeholder="Seleccionar tipo" /></div>
              <div>
                <Label>Nivel de riesgo *</Label>
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {(Object.keys(RISK_META) as RiskLevel[]).map((r) => (
                    <button key={r} type="button" onClick={() => setField("risk_level", r)}
                      className={`rounded-md border py-2 text-xs sm:text-sm transition-colors ${form.risk_level === r ? "border-foreground bg-muted font-medium" : "border-border hover:bg-muted/50"}`}>
                      {RISK_META[r].label}
                    </button>
                  ))}
                </div>
              </div>
            </section>

            {/* 5. Peligro y riesgo (solo mejora / inseguro) */}
            {form.category !== "comportamiento_seguro" && (
              <section className="space-y-3">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">5. Peligro y riesgo identificado</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div><Label>Peligro identificado</Label>
                    <SearchableSelect options={HAZARDS.map((h) => ({ value: h, label: h }))}
                      value={form.hazard ?? ""} onValueChange={(v) => setField("hazard", v)}
                      placeholder="Seleccionar peligro" /></div>
                  <div><Label>Riesgo asociado</Label>
                    <Input maxLength={200} list="risk-suggestions" value={form.associated_risk ?? ""}
                      onChange={(e) => setField("associated_risk", e.target.value)}
                      placeholder="Selecciona o escribe el riesgo" />
                    <datalist id="risk-suggestions">
                      {RISK_SUGGESTIONS.map((r) => <option key={r} value={r} />)}
                    </datalist></div>
                </div>
              </section>
            )}

            {/* Descripción y factores */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {form.category === "comportamiento_seguro" ? "5. Descripción de la buena práctica" : "6. Descripción y factores"}
              </h3>
              <div><Label>Descripción detallada *</Label>
                <Textarea rows={4} maxLength={4000} value={form.description ?? ""}
                  onChange={(e) => setField("description", e.target.value)}
                  placeholder={form.category === "comportamiento_seguro"
                    ? "Describe la buena práctica observada"
                    : "Describe qué observaste, dónde y en qué contexto"} />
                <p className="text-xs text-muted-foreground mt-1">{(form.description ?? "").length}/4000</p></div>
              {form.category !== "comportamiento_seguro" && (
                <div>
                  <Label>Factores contribuyentes</Label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                    {CONTRIBUTING_FACTORS.map((f) => (
                      <label key={f} className="flex items-center gap-2 text-sm">
                        <Checkbox checked={(form.contributing_factors ?? []).includes(f)} onCheckedChange={() => toggleFactor(f)} />
                        {f}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Intervención realizada */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {form.category === "comportamiento_seguro" ? "6. Intervención realizada" : "7. Intervención realizada"}
              </h3>
              <p className="text-xs text-muted-foreground">¿Qué ocurrió durante el Momento Seguro? Puedes seleccionar varias opciones.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {INTERVENTIONS.map((iv) => (
                  <label key={iv} className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={(form.intervention_options ?? []).includes(iv)}
                      onCheckedChange={() => {
                        const cur = form.intervention_options ?? [];
                        setField("intervention_options", cur.includes(iv) ? cur.filter((x) => x !== iv) : [...cur, iv]);
                      }} />
                    {iv}
                  </label>
                ))}
              </div>
              <div><Label>Comentarios de la intervención</Label>
                <Input maxLength={300} value={form.intervention_comments ?? ""}
                  onChange={(e) => setField("intervention_comments", e.target.value)}
                  placeholder="Comentario corto sobre la intervención" /></div>
            </section>

            {/* Acción / seguimiento (solo mejora / inseguro) */}
            {form.category !== "comportamiento_seguro" && (
              <section className="space-y-3">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">8. Acción / seguimiento</h3>
                <div><Label>Acción requerida</Label>
                  <Textarea rows={2} maxLength={1500} value={form.action_required ?? ""}
                    onChange={(e) => setField("action_required", e.target.value)}
                    placeholder="¿Qué acción se requiere para gestionar esta observación?" /></div>
                <div><Label>Acción inmediata / intervención</Label>
                  <Textarea rows={2} maxLength={1500} value={form.immediate_actions ?? ""}
                    onChange={(e) => setField("immediate_actions", e.target.value)} /></div>
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox checked={!!form.followup_required} onCheckedChange={(v) => setField("followup_required", !!v)} />
                  Requiere seguimiento
                </label>
                {form.followup_required && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div><Label>Responsable *</Label>
                      <SearchableSelect options={profileOptions} value={form.followup_responsible_user_id ?? ""}
                        onValueChange={(v) => setField("followup_responsible_user_id", v)} placeholder="Seleccionar responsable" /></div>
                    <div><Label>Fecha compromiso *</Label>
                      <Input type="date" value={form.followup_due_date ?? ""} onChange={(e) => setField("followup_due_date", e.target.value)} /></div>
                    <div className="sm:col-span-2"><Label>Notas de seguimiento</Label>
                      <Textarea rows={2} maxLength={1500} value={form.followup_notes ?? ""} onChange={(e) => setField("followup_notes", e.target.value)} /></div>
                  </div>
                )}
                <div><Label>Estado</Label>
                  <SearchableSelect options={(Object.keys(STATUS_META) as Status[]).map((s) => ({ value: s, label: STATUS_META[s].label }))}
                    value={form.status ?? "abierta"} onValueChange={(v) => setField("status", v)} placeholder="Estado" /></div>
              </section>
            )}

            {/* Evidencia */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {form.category === "comportamiento_seguro" ? "7. Evidencia (opcional)" : "9. Evidencia"}
              </h3>
              <Input type="file" multiple accept="image/*,video/*,application/pdf"
                onChange={(e) => handleUpload(e.target.files)} disabled={uploading} />
              <p className="text-xs text-muted-foreground">Fotografía, video o PDF relacionado con la observación. Máximo 10 MB por archivo. No es obligatoria.</p>
              {uploading && <p className="text-xs flex items-center gap-1"><Loader2 className="h-3 w-3 animate-spin" /> Subiendo...</p>}
              {!!(form.evidence_urls ?? []).length && (
                <div className="flex flex-wrap gap-2">
                  {(form.evidence_urls ?? []).map((p) => (
                    <Badge key={p} variant="secondary" className="gap-1">
                      <Paperclip className="h-3 w-3" />{p.split("/").pop()?.slice(0, 20)}
                      <button type="button" onClick={() => setField("evidence_urls", (form.evidence_urls ?? []).filter((x) => x !== p))}>
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </section>

            {/* Firmas */}
            <section className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                {form.category === "comportamiento_seguro" ? "8. Firmas digitales" : "10. Firmas digitales"}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <SignaturePad label="Firma del observador" value={form.signature_observer ?? null}
                  onChange={(v) => setField("signature_observer", v)} />
                <SignaturePad label="Firma del colaborador observado" value={form.signature_observed ?? null}
                  onChange={(v) => setField("signature_observed", v)} />
              </div>
            </section>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button>
            <Button onClick={save} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editing ? "Guardar cambios" : "Registrar Momento Seguro"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* INDICATOR DETAIL MODAL */}
      <MomentoSeguroIndicatorModal
        open={!!indicatorModal}
        onOpenChange={(v) => { if (!v) setIndicatorModal(null); }}
        title={indicatorModal?.title ?? ""}
        records={indicatorModal?.records ?? []}
        codeOf={codeOf}
        areaLabel={areaLabel}
        actionStatus={actionStatus}
        showStateFilter={indicatorModal?.showStateFilter ?? true}
        summary={indicatorModal?.summary}
        onViewDetail={(o) => setDetail(o)}
      />

      {/* DETAIL DIALOG */}
      <Dialog open={!!detail} onOpenChange={(o) => { if (!o) setDetail(null); }}>
        <DialogContent className="w-[95vw] sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{detail ? `${codeOf.get(detail.id)} · Momento Seguro` : ""}</DialogTitle>
            <DialogDescription>Detalle completo del registro</DialogDescription>
          </DialogHeader>
          {detail && (
            <div className="space-y-4 text-sm">
              <div className="flex flex-wrap gap-2">
                <Badge className={`${CATEGORY_META[detail.category as Category].chip} border-0`}>
                  {CATEGORY_META[detail.category as Category].label}
                </Badge>
                <Badge variant="outline">{obsTypeLabel(detail.observation_type)}</Badge>
                {hasAction(detail) && showFollowupBadge(detail) && <Badge className={`${actionStatus(detail).chip} border-0`}>{actionStatus(detail).label}</Badge>}
                {showStatusBadge(detail) && <Badge variant="outline">{STATUS_META[detail.status as Status].label}</Badge>}
                {detail.is_ambassador && (
                  <Badge className="bg-[#FFF3E0] text-[#B26A00] border-0"><Award className="h-3 w-3 mr-1" />Embajador Misión CerOSH</Badge>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                <p><span className="text-muted-foreground">Fecha:</span> {detail.observation_date}{detail.observation_time ? ` ${detail.observation_time.slice(0, 5)}` : ""}</p>
                <p><span className="text-muted-foreground">Área:</span> {areaLabel(detail)}</p>
                {detail.process && <p><span className="text-muted-foreground">Proceso:</span> {detail.process}</p>}
                {detail.location && <p><span className="text-muted-foreground">Lugar:</span> {detail.location}</p>}
                {detail.activity_observed && <p className="sm:col-span-2"><span className="text-muted-foreground">Actividad observada:</span> {detail.activity_observed}</p>}
                <p><span className="text-muted-foreground">Observador:</span> {detail.observer_name ?? "—"}</p>
                <p><span className="text-muted-foreground">Colaborador:</span> {detail.observed_name ?? "—"}{detail.observed_position ? ` (${detail.observed_position})` : ""}</p>
                {detail.behavior_category && <p className="sm:col-span-2"><span className="text-muted-foreground">Tipo de observación:</span> {detail.behavior_category}</p>}
                {detail.hazard && <p><span className="text-muted-foreground">Peligro:</span> {detail.hazard}</p>}
                {detail.associated_risk && <p><span className="text-muted-foreground">Riesgo:</span> {detail.associated_risk} ({RISK_META[detail.risk_level as RiskLevel].label})</p>}
              </div>

              <div>
                <p className="text-muted-foreground mb-1">Descripción</p>
                <p className="whitespace-pre-wrap rounded-lg bg-muted/50 p-3">{detail.description}</p>
              </div>

              {!!detail.contributing_factors?.length && (
                <div><p className="text-muted-foreground mb-1">Factores contribuyentes</p>
                  <p>{detail.contributing_factors.join(" · ")}</p></div>
              )}
              {!!detail.intervention_options?.length && (
                <div><p className="text-muted-foreground mb-1">Intervención realizada</p>
                  <p>{detail.intervention_options.join(" · ")}</p>
                  {detail.intervention_comments && <p className="text-xs text-muted-foreground mt-1">{detail.intervention_comments}</p>}</div>
              )}
              {detail.immediate_actions && (
                <div><p className="text-muted-foreground mb-1">Acción inmediata</p>
                  <p className="whitespace-pre-wrap">{detail.immediate_actions}</p></div>
              )}
              {detail.action_required && (
                <div><p className="text-muted-foreground mb-1">Acción requerida</p>
                  <p className="whitespace-pre-wrap">{detail.action_required}</p></div>
              )}
              {detail.followup_required && (
                <div><p className="text-muted-foreground mb-1">Seguimiento</p>
                  <p>Responsable: {profileName(detail.followup_responsible_user_id)} · Compromiso: {detail.followup_due_date ?? "—"}</p>
                  {detail.followup_notes && <p className="text-xs text-muted-foreground mt-1">{detail.followup_notes}</p>}</div>
              )}
              {!!detail.evidence_urls?.length && (
                <div><p className="text-muted-foreground mb-1">Evidencias</p>
                  <div className="flex flex-wrap gap-2">
                    {detail.evidence_urls.map((u) => (
                      <Badge key={u} variant="secondary" className="gap-1">
                        <Paperclip className="h-3 w-3" />{u.split("/").pop()?.slice(0, 24)}
                      </Badge>
                    ))}
                  </div></div>
              )}
              {(detail.signature_observer || detail.signature_observed) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {detail.signature_observer && (
                    <div><p className="text-muted-foreground mb-1">Firma del observador</p>
                      <img src={detail.signature_observer} alt="Firma observador" className="h-20 rounded-md border border-border bg-white" /></div>
                  )}
                  {detail.signature_observed && (
                    <div><p className="text-muted-foreground mb-1">Firma del colaborador</p>
                      <img src={detail.signature_observed} alt="Firma colaborador" className="h-20 rounded-md border border-border bg-white" /></div>
                  )}
                </div>
              )}
              {canEdit(detail) && (
                <div className="flex justify-end">
                  <Button size="sm" onClick={() => { openEdit(detail); }}>Actualizar seguimiento</Button>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!toDelete} onOpenChange={(o) => !o && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Eliminar observación</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará el registro de {toDelete?.observed_name ?? "el colaborador"}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
