/**
 * Roles shown in the Role Switcher. The four generic roles from the brief map to
 * Diagone's real roles:
 *   Clinic Admin + Front-Desk Staff  -> clinic      (practice admin and front desk)
 *   Doctor                           -> doctor      (referring doctor)
 *   Equipment / Test Provider        -> technician  (Diagone technician)
 *   (provider back office)           -> operations  (Diagone operations and admin)
 */
export type RoleKey = "clinic" | "doctor" | "technician" | "operations";

export type Permission =
  | "order:create"
  | "order:view_own_practice"
  | "order:view_all"
  | "order:view_assigned"
  | "order:cancel"
  | "booking:confirm"
  | "booking:direct_book"
  | "insurance:view"
  | "insurance:verify"
  | "intake:manage"
  | "schedule:view"
  | "testing:perform"
  | "results:view"
  | "report:diagnose"
  | "report:view_final"
  | "report:resend"
  | "billing:manage"
  | "audit:view"
  | "phi:reveal"
  | "phi:view_contact"
  | "practice:manage"
  | "practice:admin";

export interface RoleDefinition {
  key: RoleKey;
  label: string;
  shortLabel: string;
  description: string;
  persona: {
    name: string;
    title: string;
    org: string;
    /** Practice id for clinic-side roles, location id for Diagone roles. */
    scopeId: string;
    referringProviderId?: string;
    technicianId?: string;
  };
  permissions: Permission[];
  home: string;
}

export interface SessionInfo {
  role: RoleKey;
  startedAt: number;
  expiresAt: number;
  mfa: boolean;
}
