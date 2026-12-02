import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { NavLink, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Newspaper,
  Building2,
  Users,
  ClipboardCheck,
  ClipboardList,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  ShieldCheck,
  ChevronDown,
  UtensilsCrossed,
  Briefcase,
  ShoppingCart,
  Calculator,
  Megaphone,
  Wrench,
  Monitor,
  Target,
  Handshake,
  Hotel,
  CalendarCheck,
  Lamp,
  Sparkles,
  Hammer,
  Shield,
  DoorOpen,
  Package,
  Map,
  Rocket,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useVisibleMenuKeys } from "@/hooks/useMenuPermissions";
import { useAreas, useMemberships } from "@/hooks/useSupabaseData";

// Map top-level area route -> area name in DB
const AREA_ROUTE_TO_NAME: Record<string, string> = {
  "/ayb": "Alimentos y Bebidas",
  "/comercial": "Comercial",
  "/compras": "Compras",
  "/contraloria": "Contraloría",
  "/mercadeo": "Mercadeo",
  "/operaciones": "Operaciones",
  "/tecnologia": "Tecnología",
  "/rrhh": "Recursos Humanos",
};

interface NavChild {
  to: string;
  label: string;
  icon?: LucideIcon;
  children?: { to: string; label: string; icon?: LucideIcon }[];
}

interface NavItem {
  to: string;
  icon: typeof Newspaper;
  label: string;
  children?: NavChild[];
}

const navItems: NavItem[] = [
  { to: "/", icon: Newspaper, label: "NotiOSH" },
  { to: "/aplicaciones", icon: Monitor, label: "Aplicaciones" },
  {
    to: "/ayb",
    icon: UtensilsCrossed,
    label: "Alimentos y Bebidas",
    children: [
      { to: "/ayb/objetivos", label: "Objetivos", icon: Target },
      { to: "/ayb/leader-pass", label: "Leader Pass", icon: ClipboardList },
      { to: "/ayb/calidad", label: "Calidad", icon: ShieldCheck },
      { to: "/ayb/evaluaciones", label: "Evaluaciones", icon: ClipboardCheck },
      { to: "/ayb/control-acceso", label: "Control de Acceso", icon: DoorOpen },
      { to: "/ayb/mision-cerosh", label: "Misión CerOSH", icon: Rocket },
    ],
  },
  {
    to: "/comercial",
    icon: Briefcase,
    label: "Comercial",
    children: [
      {
        to: "/comercial/comercial",
        label: "Comercial",
        icon: Handshake,
        children: [{ to: "/comercial/comercial/control-acceso", label: "Control de Acceso", icon: DoorOpen }],
      },
      {
        to: "/comercial/hospitalidad",
        label: "Hospitalidad",
        icon: Hotel,
        children: [{ to: "/comercial/hospitalidad/control-acceso", label: "Control de Acceso", icon: DoorOpen }],
      },
      {
        to: "/comercial/reservas",
        label: "Reservas",
        icon: CalendarCheck,
        children: [{ to: "/comercial/reservas/control-acceso", label: "Control de Acceso", icon: DoorOpen }],
      },
      { to: "/comercial/objetivos", label: "Objetivos", icon: Target },
      { to: "/comercial/leader-pass", label: "Leader Pass", icon: ClipboardList },
      { to: "/comercial/calidad", label: "Calidad", icon: ShieldCheck },
      { to: "/comercial/evaluaciones", label: "Evaluaciones", icon: ClipboardCheck },
      { to: "/comercial/control-acceso", label: "Control de Acceso", icon: DoorOpen },
      { to: "/comercial/mision-cerosh", label: "Misión CerOSH", icon: Rocket },
    ],
  },
  {
    to: "/compras",
    icon: ShoppingCart,
    label: "Compras",
    children: [
      { to: "/compras/objetivos", label: "Objetivos", icon: Target },
      { to: "/compras/leader-pass", label: "Leader Pass", icon: ClipboardList },
      { to: "/compras/calidad", label: "Calidad", icon: ShieldCheck },
      { to: "/compras/evaluaciones", label: "Evaluaciones", icon: ClipboardCheck },
      { to: "/compras/control-acceso", label: "Control de Acceso", icon: DoorOpen },
      { to: "/compras/mision-cerosh", label: "Misión CerOSH", icon: Rocket },
    ],
  },
  {
    to: "/contraloria",
    icon: Calculator,
    label: "Contraloría",
    children: [
      { to: "/contraloria/objetivos", label: "Objetivos", icon: Target },
      { to: "/contraloria/leader-pass", label: "Leader Pass", icon: ClipboardList },
      { to: "/contraloria/calidad", label: "Calidad", icon: ShieldCheck },
      { to: "/contraloria/evaluaciones", label: "Evaluaciones", icon: ClipboardCheck },
      { to: "/contraloria/control-acceso", label: "Control de Acceso", icon: DoorOpen },
      { to: "/contraloria/mision-cerosh", label: "Misión CerOSH", icon: Rocket },
    ],
  },
  {
    to: "/mercadeo",
    icon: Megaphone,
    label: "Mercadeo",
    children: [
      { to: "/mercadeo/objetivos", label: "Objetivos", icon: Target },
      { to: "/mercadeo/leader-pass", label: "Leader Pass", icon: ClipboardList },
      { to: "/mercadeo/calidad", label: "Calidad", icon: ShieldCheck },
      { to: "/mercadeo/evaluaciones", label: "Evaluaciones", icon: ClipboardCheck },
      { to: "/mercadeo/control-acceso", label: "Control de Acceso", icon: DoorOpen },
      { to: "/mercadeo/mision-cerosh", label: "Misión CerOSH", icon: Rocket },
    ],
  },
  {
    to: "/operaciones",
    icon: Wrench,
    label: "Operaciones",
    children: [
      {
        to: "/operaciones/glowingdesk",
        label: "GlowingDesk",
        icon: Lamp,
        children: [{ to: "/operaciones/glowingdesk/control-acceso", label: "Control de Acceso", icon: DoorOpen }],
      },
      {
        to: "/operaciones/housekeeping",
        label: "Comfort & Housekeeping",
        icon: Sparkles,
        children: [{ to: "/operaciones/housekeeping/control-acceso", label: "Control de Acceso", icon: DoorOpen }],
      },
      {
        to: "/operaciones/mantenimiento",
        label: "Mantenimiento",
        icon: Hammer,
        children: [{ to: "/operaciones/mantenimiento/control-acceso", label: "Control de Acceso", icon: DoorOpen }],
      },
      {
        to: "/operaciones/seguridad",
        label: "Seguridad",
        icon: Shield,
        children: [
          { to: "/operaciones/seguridad/control-acceso", label: "Control de Acceso", icon: DoorOpen },
          { to: "/operaciones/seguridad/control-activos", label: "Control de Activos", icon: Package },
        ],
      },
      { to: "/operaciones/objetivos", label: "Objetivos", icon: Target },
      { to: "/operaciones/leader-pass", label: "Leader Pass", icon: ClipboardList },
      { to: "/operaciones/calidad", label: "Calidad", icon: ShieldCheck },
      { to: "/operaciones/evaluaciones", label: "Evaluaciones", icon: ClipboardCheck },
      { to: "/operaciones/control-acceso", label: "Control de Acceso", icon: DoorOpen },
      { to: "/operaciones/mision-cerosh", label: "Misión CerOSH", icon: Rocket },
    ],
  },
  {
    to: "/rrhh",
    icon: Users,
    label: "Recursos Humanos",
    children: [
      { to: "/estructura", label: "Estructura", icon: Building2 },
      { to: "/colaboradores", label: "Colaboradores", icon: Users },
      { to: "/objetivos", label: "Objetivos", icon: Target },
      { to: "/leader-pass", label: "Leader Pass", icon: ClipboardList },
      { to: "/calidad/auditorias", label: "Calidad", icon: ShieldCheck },
      { to: "/evaluaciones", label: "Evaluaciones", icon: ClipboardCheck },
      { to: "/osh-people", label: "OSH People", icon: Sparkles },
      { to: "/mision-cerosh", label: "Misión CerOSH", icon: Rocket },
      { to: "/seleccion-desarrollo", label: "Selección y Desarrollo", icon: Handshake },
      { to: "/osh-recruitment", label: "OSH Recruitment", icon: Briefcase },
      { to: "/momento-seguro", label: "Momento Seguro", icon: ShieldCheck },
      { to: "/rrhh/control-acceso", label: "Control de Acceso", icon: DoorOpen },
    ],
  },
  {
    to: "/tecnologia",
    icon: Monitor,
    label: "Tecnología",
    children: [
      { to: "/tecnologia/objetivos", label: "Objetivos", icon: Target },
      { to: "/tecnologia/leader-pass", label: "Leader Pass", icon: ClipboardList },
      { to: "/tecnologia/calidad", label: "Calidad", icon: ShieldCheck },
      { to: "/tecnologia/evaluaciones", label: "Evaluaciones", icon: ClipboardCheck },
      { to: "/tecnologia/control-acceso", label: "Control de Acceso", icon: DoorOpen },
      { to: "/tecnologia/mision-cerosh", label: "Misión CerOSH", icon: Rocket },
    ],
  },
  { to: "/organigrama", icon: Building2, label: "Organigrama" },
  { to: "/administracion", icon: Settings, label: "Administración" },
];

export default function AppSidebar() {
  const { user, roles } = useAuth();
  // After signing in the panel starts reduced to icons; the arrow in the header opens it.
  const [collapsed, setCollapsed] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Start with every section closed: after signing in the menu shows only its top-level options.
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set<string>());
  const location = useLocation();
  const visibleMenuKeys = useVisibleMenuKeys();
  const { data: areas = [] } = useAreas();
  const { data: memberships = [] } = useMemberships();
  const isSuperAdmin = roles.includes("super_admin" as any);
  // Pending assessments with their evaluators (RLS limits a leader to his own; super admin sees all)
  const { data: assessmentEvalRows = [] } = useQuery({
    queryKey: ['my_assessment_areas', user?.id, isSuperAdmin],
    enabled: !!user?.id,
    queryFn: async () => {
      const [{ data: evs }, { data: sc }] = await Promise.all([
        (supabase.from('assessment_evaluations' as any) as any).select('id, completed_at, evaluator_user_id').is('completed_at', null),
        (supabase.from('assessment_competency_scores' as any) as any).select('evaluation_id, evaluator_user_id'),
      ]);
      const byEval = new globalThis.Map<string, Set<string>>();
      ((evs ?? []) as any[]).forEach((e) => {
        const s = new Set<string>();
        if (e.evaluator_user_id) s.add(e.evaluator_user_id);
        byEval.set(e.id, s);
      });
      ((sc ?? []) as any[]).forEach((r) => {
        if (r.evaluator_user_id && byEval.has(r.evaluation_id)) byEval.get(r.evaluation_id)!.add(r.evaluator_user_id);
      });
      return Array.from(byEval.entries()).map(([id, set]) => ({ id, evaluators: Array.from(set) }));
    },
  });
  // Per-area pending count. "Mis Assessment" lives in the evaluator's own area.
  const assessmentCountByArea = useMemo(() => {
    const counts = new globalThis.Map<string, number>();
    const areasOf = (uid: string) => memberships.filter((m) => m.user_id === uid).map((m) => m.area_id);
    assessmentEvalRows.forEach((row) => {
      const evaluators = isSuperAdmin ? row.evaluators : row.evaluators.filter((u) => u === user?.id);
      const areaSet = new Set<string>();
      evaluators.forEach((u) => areasOf(u).forEach((a) => areaSet.add(a)));
      areaSet.forEach((a) => counts.set(a, (counts.get(a) ?? 0) + 1));
    });
    // Leaders always see the option in their own area (even with 0)
    const isLeader = roles.some((r: any) => ['lider_subarea', 'gestor_area', 'admin_area'].includes(r));
    if (isLeader) areasOf(user?.id ?? '').forEach((a) => { if (!counts.has(a)) counts.set(a, 0); });
    return counts;
  }, [assessmentEvalRows, memberships, roles, user?.id, isSuperAdmin]);
  const myAssessmentAreaIds = useMemo(() => Array.from(assessmentCountByArea.keys()), [assessmentCountByArea]);

  // Determine which area routes the user is allowed to see
  const allowedAreaRoutes = useMemo(() => {
    // Super admins see all area menus
    if (roles.includes("super_admin" as any)) {
      return null; // null = no restriction
    }
    const userAreaIds = memberships.filter((m) => m.user_id === user?.id).map((m) => m.area_id);
    const userAreaNames = areas.filter((a) => userAreaIds.includes(a.id)).map((a) => a.name);
    const allowed = new Set<string>();
    for (const [route, name] of Object.entries(AREA_ROUTE_TO_NAME)) {
      if (userAreaNames.includes(name)) allowed.add(route);
    }
    return allowed;
  }, [roles, memberships, areas, user?.id]);

  // Filter nav items based on permissions
  const filteredNavItems = useMemo(() => {
    return navItems
      .filter((item) => visibleMenuKeys.has(item.to))
      .filter((item) => {
        // Restrict area menus to user's area
        if (!(item.to in AREA_ROUTE_TO_NAME)) return true;
        if (allowedAreaRoutes === null) return true;
        return allowedAreaRoutes.has(item.to);
      })
      .map((item) => {
        if (!item.children) return item;
        const filteredChildren = item.children
          .filter((child) => visibleMenuKeys.has(child.to))
          .map((child) => {
            if (!child.children) return child;
            return {
              ...child,
              children: child.children.filter((sub) => visibleMenuKeys.has(sub.to)),
            };
          })
          .filter((child) => !child.children || child.children.length > 0);
        if (filteredChildren.length === 0) return null;
        return { ...item, children: filteredChildren };
      })
      .filter(Boolean) as NavItem[];
  }, [visibleMenuKeys, allowedAreaRoutes]);

  const isAreaLeader = roles.some((r: any) => ['lider_subarea', 'gestor_area', 'admin_area'].includes(r));
  const navWithAssessments = useMemo(() => {
    const norm = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
    return filteredNavItems.map((item) => {
      const areaNameForRoute = AREA_ROUTE_TO_NAME[item.to];
      if (!item.children || !areaNameForRoute) return item;
      const area = areas.find((a) => norm(a.name) === norm(areaNameForRoute));
      if (!area) return item;
      const extra: any[] = [];
      if (myAssessmentAreaIds.includes(area.id)) extra.push({ to: `/mis-assessments?area=${area.id}`, icon: ClipboardCheck, label: `Mis Assessment (${assessmentCountByArea.get(area.id) ?? 0})` });
      // OSH Recruitment: leaders/area admins request vacancies from each of their areas
      if (isAreaLeader || isSuperAdmin) extra.push({ to: `/osh-recruitment?area=${area.id}`, icon: Briefcase, label: "OSH Recruitment" });
      return extra.length ? { ...item, children: [...item.children, ...extra] } : item;
    });
  }, [filteredNavItems, myAssessmentAreaIds, areas, assessmentCountByArea, isAreaLeader, isSuperAdmin]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const toggleGroup = (to: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(to)) next.delete(to);
      else next.add(to);
      return next;
    });
  };

  if (!user) return null;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      {/* Header */}
      <div
        className={cn(
          "flex items-center gap-3 h-16 border-b border-sidebar-border shrink-0",
          collapsed ? "px-2 justify-center" : "px-4",
        )}
      >
        {!collapsed && (
          <img
            src="https://dnifnjmiqbrtnmeqjizw.supabase.co/storage/v1/object/public/OSH-B/OSH-B.png"
            alt="EasyConnect logo"
            className="w-9 h-9 rounded-lg object-contain shrink-0 brightness-0 invert"
          />
        )}
        {!collapsed && (
          <div className="overflow-hidden">
            <h1 className="text-sm font-display font-extrabold truncate text-sidebar-foreground">Work Plan</h1>
            {/*<p className="text-xs font-bold text-sidebar-primary tracking-wide">RH</p>*/}
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "hidden lg:flex items-center justify-center w-7 h-7 rounded-md border border-sidebar-border bg-sidebar-accent/40 text-sidebar-foreground hover:bg-sidebar-accent transition-colors shrink-0",
            collapsed ? "mx-auto" : "ml-auto",
          )}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
        {/* Mobile close */}
        <button
          onClick={() => setMobileOpen(false)}
          className="ml-auto flex lg:hidden items-center justify-center w-7 h-7 rounded-md hover:bg-sidebar-accent text-sidebar-foreground/50 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto scrollbar-thin">
        {navWithAssessments.map((item) => {
          const isActive = location.pathname === item.to || (item.to !== "/" && location.pathname.startsWith(item.to));

          if (item.children && item.children.length > 0) {
            const isGroupExpanded = expandedGroups.has(item.to);
            return (
              <div key={item.to}>
                <button
                  onClick={() => toggleGroup(item.to)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all w-full group",
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
                  )}
                >
                  <item.icon className={cn("w-[18px] h-[18px] shrink-0", isActive && "text-sidebar-primary")} />
                  {!collapsed && (
                    <>
                      <span className="truncate flex-1 text-left">{item.label}</span>
                      <ChevronDown
                        className={cn(
                          "w-3.5 h-3.5 transition-transform duration-200 opacity-50",
                          isGroupExpanded && "rotate-180",
                        )}
                      />
                    </>
                  )}
                </button>
                {isGroupExpanded && !collapsed && (
                  <div className="ml-5 pl-3 border-l border-sidebar-border/50 space-y-0.5 mt-0.5">
                    {item.children.map((child) => {
                      const childActive = location.pathname + location.search === child.to || location.pathname === child.to;
                      const hasSubChildren = child.children && child.children.length > 0;
                      const isSubExpanded = expandedGroups.has(child.to);

                      if (hasSubChildren) {
                        return (
                          <div key={child.to}>
                            <button
                              onClick={() => toggleGroup(child.to)}
                              className={cn(
                                "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all w-full",
                                childActive
                                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                                  : "text-sidebar-foreground/60 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground",
                              )}
                            >
                              {child.icon && (
                                <child.icon className={cn("w-4 h-4 shrink-0", childActive && "text-sidebar-primary")} />
                              )}
                              <span className="truncate flex-1 text-left">{child.label}</span>
                              <ChevronDown
                                className={cn(
                                  "w-3 h-3 transition-transform duration-200 opacity-50",
                                  isSubExpanded && "rotate-180",
                                )}
                              />
                            </button>
                            {isSubExpanded && (
                              <div className="ml-4 pl-3 border-l border-sidebar-border/50 space-y-0.5 mt-0.5">
                                {child.children!.map((sub) => {
                                  const subActive = location.pathname === sub.to;
                                  return (
                                    <NavLink
                                      key={sub.to}
                                      to={sub.to}
                                      className={cn(
                                        "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all",
                                        subActive
                                          ? "bg-sidebar-primary/20 text-sidebar-primary font-medium"
                                          : "text-sidebar-foreground/55 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground",
                                      )}
                                    >
                                      {sub.icon && <sub.icon className="w-3.5 h-3.5 shrink-0" />}
                                      <span className="truncate">{sub.label}</span>
                                    </NavLink>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      }

                      return (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          className={cn(
                            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all",
                            childActive
                              ? "bg-sidebar-primary/20 text-sidebar-primary font-medium"
                              : "text-sidebar-foreground/60 hover:bg-sidebar-accent/40 hover:text-sidebar-foreground",
                          )}
                        >
                          {child.icon && (
                            <child.icon className={cn("w-4 h-4 shrink-0", childActive && "text-sidebar-primary")} />
                          )}
                          <span className="truncate">{child.label}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground",
              )}
            >
              <item.icon className={cn("w-[18px] h-[18px] shrink-0", isActive && "text-sidebar-primary")} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

    </div>
  );

  return (
    <>
      {/* Mobile trigger */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-3 left-3 z-50 lg:hidden bg-card shadow-md border"
        onClick={() => setMobileOpen(true)}
      >
        <Menu className="w-5 h-5" />
      </Button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 h-full z-40 transition-all duration-300 shadow-xl",
          collapsed ? "w-[68px]" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {sidebarContent}
      </aside>

      {/* Spacer */}
      <div className={cn("hidden lg:block shrink-0 transition-all duration-300", collapsed ? "w-[68px]" : "w-64")} />
    </>
  );
}
