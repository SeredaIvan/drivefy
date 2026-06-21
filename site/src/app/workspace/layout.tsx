import React from 'react';
import { requirePermission } from '@/common/permissions/server';
import { Permission } from '@/common/permissions/permissions';
import { WorkspaceShell } from '@/components/workspace/WorkspaceShell';

/**
 * Workspace-wide access gate. The check runs on the server (SSR) from the JWT
 * cookie, so non-staff are redirected before any HTML is produced — this avoids
 * the hydration mismatch a client-side guard caused. Finer-grained, per-screen
 * access is enforced in each page (also SSR) and in hooks for table actions.
 */
export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  // The session is resolved from the JWT cookie on the server. We pass the role
  // down so client components (sidebar, table actions) render from the SAME role
  // on the server and on the first client render — no hydration mismatch.
  const session = await requirePermission(Permission.ACCESS_WORKSPACE, '/');

  return <WorkspaceShell role={session.role}>{children}</WorkspaceShell>;
}
