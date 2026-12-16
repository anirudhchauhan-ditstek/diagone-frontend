"use client";

import { Check, ChevronDown, Menu, Building2, Stethoscope, Activity, Headset, Route } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { ROLES, ROLE_ORDER } from "@/lib/rbac";
import type { RoleKey } from "@/types/rbac";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SessionTimer } from "./SessionTimer";

const ROLE_ICON: Record<RoleKey, typeof Building2> = { clinic: Building2, doctor: Stethoscope, technician: Activity, operations: Headset };

/** Role switcher: the brief's four roles mapped onto Diagone's real roles. */
export function RoleSwitcher() {
  const { role, def, setRole } = useAuth();
  const Icon = ROLE_ICON[role];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex h-7 items-center gap-2 rounded-md border border-hairline bg-surface pl-2 pr-1.5 text-left text-[12px] transition hover:bg-slate-50"
        aria-label="Switch role"
      >
        <Icon className="size-3.5 text-primary" aria-hidden />
        <span className="hidden text-subtle sm:inline">Viewing as</span>
        <span className="font-semibold text-ink">{def.label}</span>
        <ChevronDown className="size-3.5 text-slate-400" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Switch role</DropdownMenuLabel>
        {ROLE_ORDER.map((k) => {
          const r = ROLES[k];
          const I = ROLE_ICON[k];
          return (
            <DropdownMenuItem key={k} onSelect={() => setRole(k)} className="items-start py-2.5">
              <span className="mt-0.5 grid size-7 place-items-center rounded-md bg-primary-soft text-primary">
                <I className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-semibold">{r.label}</span>
                <span className="block text-xs text-subtle">
                  {r.persona.name} · {r.persona.org}
                </span>
                <span className="mt-0.5 block text-xs text-muted">{r.description}</span>
              </span>
              {k === role && <Check className="mt-1 text-primary" />}
            </DropdownMenuItem>
          );
        })}
        <DropdownMenuSeparator />
        <p className="px-2.5 py-1.5 text-[11px] leading-snug text-subtle">
          Switching role re-applies route guards, navigation, data scope and patient-data masking. Every switch is written to the activity log.
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function TopBar({ onMenu, onGuide, className }: { onMenu: () => void; onGuide: () => void; className?: string }) {
  return (
    <div className={cn("sticky top-0 z-30 flex h-10 items-center gap-2 border-b border-hairline bg-surface/95 px-3 backdrop-blur md:px-5", className)}>
      <Button variant="ghost" size="icon-sm" className="md:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu />
      </Button>
      <span className="hidden rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700 sm:inline">Demo</span>
      <span className="hidden truncate text-[12px] text-subtle lg:inline">Synthetic patients only. Demo clock: Tue, Dec 15, 2026, 9:30 AM</span>
      <div className="ml-auto flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={onGuide} className="hidden text-primary sm:inline-flex">
          <Route /> Lifecycle guide
        </Button>
        <SessionTimer />
        <RoleSwitcher />
      </div>
    </div>
  );
}
