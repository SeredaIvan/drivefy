import React from 'react';
import { requirePermission } from '@/common/permissions/server';
import { Permission } from '@/common/permissions/permissions';
import SettingsClient from './SettingsClient';

export const dynamic = 'force-dynamic';

export default async function CompanySettingsPage() {
  // Company settings (payout details, IBAN, logo) are owner-only — enforced on SSR.
  await requirePermission(Permission.MANAGE_COMPANY, '/workspace/handover');

  return <SettingsClient />;
}
