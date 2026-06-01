'use server';

import { revalidateTag, revalidatePath } from 'next/cache';
import { getServerSession } from './auth';
import { isStaff } from './base';
import { WorkspaceEntityType } from '@/common/types/workspace';

/**
 * Centralized service to revalidate workspace-related data.
 * It automatically handles company-specific tagging to ensure data isolation.
 */
export async function revalidateWorkspace(entity: WorkspaceEntityType, companyId?: number) {
  const session = await getServerSession();

  if (!isStaff(session)) {
    return { success: false, error: 'Unauthorized or Forbidden' };
  }

  const id = companyId || session?.companyId;
  if (!id) {
    return { success: false, error: 'No company association found' };
  }

  const tagsToRevalidate = [
    entity as string,
    `${entity}-list`,
    `${entity}-company-${id}`,
    `${entity}-list-company-${id}`,
  ];

  if (entity === WorkspaceEntityType.PICKUP_POINT) {
    tagsToRevalidate.push('pickup-points-map');
    tagsToRevalidate.push(`pickup-points-map-${id}`);
  }

  try {
    tagsToRevalidate.forEach((tag) => {
      revalidateTag(tag, 'default');
    });
    revalidatePath(`/workspace/${entity}`, 'page');
    
    return { success: true };
  } catch (err) {
    console.error(`Failed to revalidate workspace entity: ${entity} for company: ${id}`, err);
    return { success: false, error: 'Revalidation failed' };
  }
}
