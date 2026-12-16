"use client";

import * as React from "react";
import type { Permission, RoleDefinition, RoleKey } from "@/types/rbac";
import { ROLES, can as canFn } from "@/lib/rbac";
import { useData } from "@/context/DataStore";

/** Idle timeout for the simulated session (HIPAA-style automatic logoff). */
export const SESSION_TIMEOUT_MS = 15 * 60 * 1000;
export const SESSION_WARNING_MS = 2 * 60 * 1000;

interface AuthState {
  role: RoleKey;
  def: RoleDefinition;
  setRole: (role: RoleKey) => void;
  can: (p: Permission) => boolean;
  /** Epoch ms when the session expires without activity. */
  expiresAt: number;
  locked: boolean;
  lockReason: "timeout" | "signout";
  extendSession: () => void;
  signOutNow: () => void;
  unlock: () => void;
}

const AuthCtx = React.createContext<AuthState | null>(null);
const ROLE_KEY = "diagone-demo-role";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const data = useData();
  const [role, setRoleState] = React.useState<RoleKey>(() => {
    try {
      const saved = window.localStorage.getItem(ROLE_KEY) as RoleKey | null;
      if (saved && saved in ROLES) return saved;
    } catch {
      /* ignore */
    }
    return "clinic";
  });
  const [expiresAt, setExpiresAt] = React.useState(() => Date.now() + SESSION_TIMEOUT_MS);
  const [locked, setLocked] = React.useState(false);
  const [lockReason, setLockReason] = React.useState<"timeout" | "signout">("signout");
  const def = ROLES[role];

  // Keep the data store's actor in sync for audit attribution.
  React.useEffect(() => {
    data.setActor({ name: def.persona.name, roleLabel: def.shortLabel });
  }, [data, def]);

  const extendSession = React.useCallback(() => setExpiresAt(Date.now() + SESSION_TIMEOUT_MS), []);

  // Any user activity resets the idle timer (throttled).
  React.useEffect(() => {
    if (locked) return;
    let last = 0;
    const onActivity = () => {
      const now = Date.now();
      if (now - last > 5000) {
        last = now;
        setExpiresAt(now + SESSION_TIMEOUT_MS);
      }
    };
    const events = ["mousedown", "keydown", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, onActivity));
  }, [locked]);

  React.useEffect(() => {
    if (locked) return;
    const id = window.setInterval(() => {
      if (Date.now() >= expiresAt) {
        setLockReason("timeout");
        setLocked(true);
        data.log("session", "Session timed out", "Automatic logoff after 15 minutes idle.");
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [expiresAt, locked, data]);

  const setRole = React.useCallback(
    (next: RoleKey) => {
      if (next === role) return;
      try {
        window.localStorage.setItem(ROLE_KEY, next);
      } catch {
        /* ignore */
      }
      data.log("session", "Role switched", `Signed in as ${ROLES[next].persona.name} (${ROLES[next].label}).`);
      setRoleState(next);
      setExpiresAt(Date.now() + SESSION_TIMEOUT_MS);
    },
    [role, data],
  );

  const value: AuthState = {
    role,
    def,
    setRole,
    can: (p) => canFn(role, p),
    expiresAt,
    locked,
    lockReason,
    extendSession,
    signOutNow: () => {
      setLockReason("signout");
      setLocked(true);
      data.log("session", "Signed out", "User ended the session.");
    },
    unlock: () => {
      setLocked(false);
      setExpiresAt(Date.now() + SESSION_TIMEOUT_MS);
      data.log("session", "Signed in", "Signed in with password and two-factor code.");
    },
  };

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth(): AuthState {
  const ctx = React.useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
