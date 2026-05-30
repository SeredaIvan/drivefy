'use server';

import { revalidateTag } from 'next/cache';
import { getServerSession } from './auth';
import { isStaff } from './base';

/**
 * Server Action to revalidate specific tags.
 * Protected by RBAC to ensure only staff can trigger it.
 */
export async function revalidateAction(tag: string, profile: string = 'default') {
  const session = await getServerSession();

  if (!isStaff(session)) {
    return { success: false, error: 'Unauthorized or Forbidden' };
  }

  try {
    revalidateTag(tag, profile);
    return { success: true };
  } catch (err) {
    console.error(`Failed to revalidate tag: ${tag} with profile: ${profile}`, err);
    return { success: false, error: 'Revalidation failed' };
  }
}
