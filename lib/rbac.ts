import type { Permission, RoleDefinition, RoleKey } from "@/types/rbac";

export const ROLES: Record<RoleKey, RoleDefinition> = {
  clinic: {
    key: "clinic",
    label: "Clinic Admin / Front Desk",
    shortLabel: "Clinic staff",
    description: "Creates orders, uploads documents, tracks bookings and receives final reports.",
    persona: { name: "Ana Torres", title: "Front desk lead", org: "Lakeside ENT, Austin", scopeId: "pr_lakeside" },
    permissions: [
      "order:create",
      "order:view_own_practice",
      "order:cancel",
      "insurance:view",
      "report:view_final",
      "phi:reveal",
      "phi:view_contact",
      "practice:manage",
      "schedule:view",
    ],
    home: "dashboard",
  },
  doctor: {
    key: "doctor",
    label: "Referring Doctor",
    shortLabel: "Doctor",
    description: "Orders tests, reviews Diagone results and signs the diagnosis.",
    persona: {
      name: "Dr. Maya Patel",
      title: "Otolaryngologist",
      org: "Lakeside ENT, Austin",
      scopeId: "pr_lakeside",
      referringProviderId: "rp_patel",
    },
    permissions: ["order:create", "order:view_own_practice", "results:view", "report:diagnose", "report:view_final", "phi:reveal"],
    home: "dashboard",
  },
  technician: {
    key: "technician",
    label: "Diagone Technician",
    shortLabel: "Technician",
    description: "Runs assigned sessions, records answers and signatures, uploads results.",
    persona: { name: "Jordan Lee", title: "Vestibular technician", org: "Diagone Austin South", scopeId: "dl_austin_s", technicianId: "t_jordan" },
    permissions: ["order:view_assigned", "schedule:view", "testing:perform", "phi:reveal"],
    home: "dashboard",
  },
  operations: {
    key: "operations",
    label: "Diagone Operations",
    shortLabel: "Operations",
    description: "Runs intake, insurance checks, booking, technician assignment, delivery and invoicing.",
    persona: { name: "Priya Natarajan", title: "Operations lead", org: "Diagone Austin South", scopeId: "dl_austin_s" },
    permissions: [
      "order:view_all",
      "order:cancel",
      "booking:confirm",
      "booking:direct_book",
      "insurance:view",
      "insurance:verify",
      "intake:manage",
      "schedule:view",
      "results:view",
      "report:view_final",
      "report:resend",
      "billing:manage",
      "audit:view",
      "phi:reveal",
      "phi:view_contact",
      "practice:admin",
      "order:create",
    ],
    home: "dashboard",
  },
};

export const ROLE_ORDER: RoleKey[] = ["clinic", "doctor", "technician", "operations"];

export function can(role: RoleKey, permission: Permission): boolean {
  return ROLES[role].permissions.includes(permission);
}

export function canAny(role: RoleKey, permissions: Permission[]): boolean {
  return permissions.some((p) => can(role, p));
}
