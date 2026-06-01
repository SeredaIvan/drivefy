import { cookies } from 'next/headers';
import { getServerSession, JWTPayload } from './auth';
import { UserRole } from '@/common/constants/roles';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

/**
 * Converts a query object to URLSearchParams string
 */
export function toSearchParams(query: Record<string, any>): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, value.toString());
    }
  });
  return params.toString();
}

/**
 * Checks if the user has staff privileges
 */
export function isStaff(session: JWTPayload | null): boolean {
  if (!session) return false;
  const staffRoles = [UserRole.OWNER, UserRole.ADMIN, UserRole.EMPLOYEE];
  return staffRoles.includes(session.role as UserRole);
}

/**
 * Base server fetcher with authentication and ISR support
 */
export async function fetchWithAuth<T>(
  path: string, 
  options: { 
    query?: Record<string, any>;
    tags?: string[];
    revalidate?: number;
    method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
    body?: any;
    companySpecificTags?: string[]; // Tags that should be suffixed with -companyId
  } = {}
): Promise<T | null> {
  const session = await getServerSession();
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  const queryString = options.query ? `?${toSearchParams(options.query)}` : '';
  const url = `${API_URL}${path.startsWith('/') ? path : `/${path}`}${queryString}`;

  const tags = options.tags || [];
  if (options.companySpecificTags && session?.companyId) {
    options.companySpecificTags.forEach(tag => {
      tags.push(tag);
      tags.push(`${tag}-company-${session.companyId}`);
    });
  }

  const res = await fetch(url, {
    method: options.method || 'GET',
    headers: {
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    next: {
      // If tags are provided, we assume dynamic workspace data and prefer revalidate: 0 
      // unless specifically overridden in options.
      revalidate: options.revalidate ?? (tags.length > 0 ? 0 : 3600),
      tags: tags.length > 0 ? tags : undefined,
    },
  });

  if (!res.ok) {
    console.error(`Fetch error [${res.status}] for ${url}`);
    return null;
  }

  const data = await res.json();
  console.log(`[fetchWithAuth] ${path} response:`, JSON.stringify(data).substring(0, 150));
  
  // Unwrap single object responses
  if (data && typeof data === 'object' && 'data' in data && !('total' in data) && Object.keys(data).length === 1) {
    console.log(`[fetchWithAuth] Unwrapping single object from ${path}`);
    return data.data as T;
  }
  
  return data as T;
}
