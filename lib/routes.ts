import type { RoleKey, Permission } from "@/types/rbac";

/**
 * Central route registry. Every view declares which roles may open it; the
 * RouteOutlet guard and the sidebar both read from here, so navigation and
 * access control can never drift apart.
 *
 * Routes are addressed by plain hash names (#orders, #order-DG-24117) so the
 * static build works on any host, including a single-file deployment.
 */
export type NavGroup = "main" | "admin" | "support";

export interface RouteDef {
  id: string;
  /** Prefix routes take a parameter: "order-" + order id. */
  prefix?: boolean;
  title: string;
  roles: RoleKey[];
  permission?: Permission;
  /** Full-screen flows hide the navigation rail. */
  fullscreen?: boolean;
  /** Which nav item stays highlighted for detail pages. */
  navParent?: string;
  nav?: { label: string; icon: string; group: NavGroup; badge?: "fax" | "orders" | "messages" };
}

const ALL: RoleKey[] = ["clinic", "doctor", "technician", "operations"];

export const ROUTES: RouteDef[] = [
  { id: "dashboard", title: "Dashboard", roles: ALL, nav: { label: "Dashboard", icon: "LayoutDashboard", group: "main" } },
  { id: "dashboard-revenue", title: "Revenue", roles: ["operations"], navParent: "dashboard" },
  { id: "revenue-", prefix: true, title: "Revenue", roles: ["operations"], navParent: "dashboard" },
  { id: "schedule", title: "Schedule", roles: ["clinic", "technician", "operations"], permission: "schedule:view", nav: { label: "Schedule", icon: "CalendarDays", group: "main" } },
  { id: "orders", title: "Orders", roles: ALL, nav: { label: "Orders", icon: "ClipboardList", group: "main", badge: "orders" } },
  { id: "order-", prefix: true, title: "Order", roles: ALL, navParent: "orders" },
  { id: "new-order", title: "Create patient order", roles: ["clinic", "doctor", "operations"], permission: "order:create", fullscreen: true, navParent: "orders" },
  { id: "new-order-", prefix: true, title: "Create patient order", roles: ["clinic", "doctor", "operations"], permission: "order:create", fullscreen: true, navParent: "orders" },
  { id: "test-", prefix: true, title: "Test result", roles: ["technician"], permission: "testing:perform", navParent: "orders" },
  { id: "diagnosis-", prefix: true, title: "Test result", roles: ["doctor"], permission: "report:diagnose", navParent: "orders" },
  { id: "fax", title: "Faxes", roles: ["operations"], permission: "intake:manage", nav: { label: "Fax", icon: "Printer", group: "main", badge: "fax" } },
  { id: "fax-order-", prefix: true, title: "Create patient order", roles: ["operations"], permission: "intake:manage", fullscreen: true, navParent: "fax" },
  { id: "invoice", title: "Invoice", roles: ["operations"], permission: "billing:manage", nav: { label: "Invoice", icon: "CircleDollarSign", group: "main" } },

  { id: "practices", title: "Practices", roles: ["operations"], permission: "practice:admin", nav: { label: "Practices", icon: "Building2", group: "admin" } },
  { id: "practice-", prefix: true, title: "Practice", roles: ["operations"], permission: "practice:admin", navParent: "practices" },
  { id: "office", title: "Office", roles: ["clinic"], permission: "practice:manage", nav: { label: "Office", icon: "Hospital", group: "admin" } },
  { id: "onboarding", title: "Onboarding process", roles: ["clinic"], permission: "practice:manage", fullscreen: true, navParent: "office" },
  { id: "users", title: "Users", roles: ["operations"], permission: "audit:view", nav: { label: "Users", icon: "Users", group: "admin" } },
  { id: "user-", prefix: true, title: "User", roles: ["operations"], permission: "audit:view", navParent: "users" },
  { id: "group-", prefix: true, title: "Group", roles: ["operations"], permission: "audit:view", navParent: "users" },

  { id: "training", title: "Training", roles: ALL, nav: { label: "Training", icon: "GraduationCap", group: "support" } },
  { id: "message", title: "Message", roles: ALL, nav: { label: "Message", icon: "Mail", group: "support", badge: "messages" } },
];

export interface RouteMatch {
  def: RouteDef | null;
  hash: string;
  param?: string;
}

export function matchRoute(hash: string): RouteMatch {
  const clean = hash.replace(/^#/, "");
  const exact = ROUTES.find((r) => !r.prefix && r.id === clean);
  if (exact) return { def: exact, hash: clean };
  const pref = ROUTES.filter((r) => r.prefix && clean.startsWith(r.id)).sort((a, b) => b.id.length - a.id.length)[0];
  if (pref) return { def: pref, hash: clean, param: clean.slice(pref.id.length) };
  return { def: null, hash: clean };
}

export function routeAllowed(def: RouteDef, role: RoleKey): boolean {
  return def.roles.includes(role);
}
