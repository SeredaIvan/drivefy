import { redirect } from 'next/navigation';
import { getServerSession } from '@/services/server/auth';
import { Permission, hasPermission } from './permissions';

/**
 * Server-side route guard. Resolves the current user from the JWT cookie and
 * enforces a permission BEFORE any HTML is produced, so access decisions never
 * differ between the server render and the client (no hydration mismatch).
 *
 * Use this in server components (layouts / pages). In-page action visibility
 * (table buttons, etc.) is handled client-side via `usePermission`.
 *
 * Imports `./permissions` directly (not the client `index`) to avoid pulling the
 * react-redux hooks into the server bundle.
 */
export async function requirePermission(
  permission: Permission,
  redirectTo = '/workspace/handover',
) {
  const session = await getServerSession();
  if (!session) redirect('/login');
  if (!hasPermission(session.role, permission)) redirect(redirectTo);
  return session;
}
