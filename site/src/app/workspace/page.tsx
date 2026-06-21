import React from 'react';
import { requirePermission } from '@/common/permissions/server';
import { Permission } from '@/common/permissions/permissions';
import DashboardClient from './DashboardClient';

export const dynamic = 'force-dynamic';

export default async function WorkspacePage() {
  // The overview/analytics dashboard is managers-only — enforced on SSR.
  // Employees are redirected to their Handover screen before any HTML renders.
  await requirePermission(Permission.VIEW_DASHBOARD, '/workspace/handover');

  return <DashboardClient />;
}
