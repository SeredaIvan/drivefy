'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useSelector } from 'react-redux';
import { selectUserRole } from '@/store/auth.slice';
import { Permission, hasPermission } from './permissions';

/**
 * Role supplied by the server (SSR) for the workspace subtree.
 *
 * `undefined` means no provider is present (e.g. the public site header) — in
 * that case permission hooks fall back to the client redux store. Inside the
 * workspace the role comes from {@link PermissionProvider}, so it is identical
 * on the server render and the first client render → no hydration mismatch.
 * (The redux store, populated from redux-persist, only becomes available on the
 * client and would otherwise diverge from the empty server store.)
 */
const PermissionRoleContext = createContext<string | null | undefined>(undefined);

export const PermissionProvider = ({
  role,
  children,
}: {
  role: string | null;
  children: ReactNode;
}) => <PermissionRoleContext.Provider value={role}>{children}</PermissionRoleContext.Provider>;

function useResolvedRole(): string | null | undefined {
  const ctxRole = useContext(PermissionRoleContext);
  const reduxRole = useSelector(selectUserRole);
  // Prefer the SSR-provided role; fall back to redux outside the provider.
  return ctxRole !== undefined ? ctxRole : reduxRole;
}

/** Whether the current user is granted a single permission. */
export function usePermission(permission: Permission): boolean {
  return hasPermission(useResolvedRole(), permission);
}

/** Returns a `can(permission)` predicate bound to the current user. */
export function usePermissions(): {
  role: string | null | undefined;
  can: (p: Permission) => boolean;
} {
  const role = useResolvedRole();
  return { role, can: (p: Permission) => hasPermission(role, p) };
}
