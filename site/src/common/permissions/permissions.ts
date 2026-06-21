import { UserRole } from '../enums';

/**
 * Centralized permission catalogue for the Drivefy Workspace.
 *
 * Instead of scattering `role === 'owner'` checks across components, every
 * access decision is expressed as a {@link Permission} and resolved against the
 * {@link ROLE_PERMISSIONS} map. Two entry points share this catalogue:
 *   - route access — enforced on the server via `requirePermission(...)`
 *     (see `server.ts`), so it never causes a hydration mismatch;
 *   - in-page controls (table buttons, nav links) — gated client-side with
 *     `usePermission(...)`.
 *
 * Note: this is the convenience/UX layer. The authoritative checks live on the
 * backend (guards + per-record ownership). Hiding a button is not security.
 */
export enum Permission {
  /** Enter the workspace area at all (any staff member). */
  ACCESS_WORKSPACE = 'workspace:access',
  /** See the overview dashboard / analytics. */
  VIEW_DASHBOARD = 'dashboard:view',

  /** Create, edit and delete car cards. */
  MANAGE_FLEET = 'fleet:manage',
  /** Operational car tasks: insurance, maintenance (ТО), expenses. */
  OPERATE_FLEET = 'fleet:operate',

  /** Create, edit and delete pickup points. */
  MANAGE_LOCATIONS = 'locations:manage',

  /** Act on rentals: confirm / reject / cancel / issue / return. */
  MANAGE_RENTALS = 'rentals:manage',

  /** Edit and delete fines from the Fines screen. */
  MANAGE_FINES = 'fines:manage',

  /** See the staff roster. */
  VIEW_EMPLOYEES = 'employees:view',
  /** Create, edit and delete staff (subject to per-target rules on the server). */
  MANAGE_EMPLOYEES = 'employees:manage',

  /** Edit company settings (payout details, IBAN, logo). */
  MANAGE_COMPANY = 'company:manage',
}

/**
 * Permissions granted to each role. Higher roles are listed explicitly rather
 * than inherited, so the full capability set of any role is readable at a glance.
 */
export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  [UserRole.OWNER]: [
    Permission.ACCESS_WORKSPACE,
    Permission.VIEW_DASHBOARD,
    Permission.MANAGE_FLEET,
    Permission.OPERATE_FLEET,
    Permission.MANAGE_LOCATIONS,
    Permission.MANAGE_RENTALS,
    Permission.MANAGE_FINES,
    Permission.VIEW_EMPLOYEES,
    Permission.MANAGE_EMPLOYEES,
    Permission.MANAGE_COMPANY,
  ],
  [UserRole.ADMIN]: [
    Permission.ACCESS_WORKSPACE,
    Permission.VIEW_DASHBOARD,
    Permission.MANAGE_FLEET,
    Permission.OPERATE_FLEET,
    Permission.MANAGE_LOCATIONS,
    Permission.MANAGE_RENTALS,
    Permission.MANAGE_FINES,
    Permission.VIEW_EMPLOYEES,
    Permission.MANAGE_EMPLOYEES,
    // No MANAGE_COMPANY — company settings are owner-only.
  ],
  [UserRole.EMPLOYEE]: [
    Permission.ACCESS_WORKSPACE,
    // Operational car tasks: insurance, ТО, expenses.
    Permission.OPERATE_FLEET,
    // Read-only access to locations, rentals and the staff roster.
    Permission.VIEW_EMPLOYEES,
  ],
};

/** Returns true if the given role is granted the permission. */
export function hasPermission(role: string | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
