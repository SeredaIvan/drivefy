import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

const JWT_SECRET = process.env.JWT_SECRET || 'secretKey';

export interface JWTPayload {
  id: number;
  email: string;
  role: string;
  name?: string;
  companyId?: number;
}

/**
 * Server-side helper to get the current user from JWT cookie.
 * Used for SSR to prevent layout shifts and hydration mismatches.
 */
export async function getServerSession(): Promise<JWTPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) return null;

    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    
    return payload as unknown as JWTPayload;
  } catch (err) {
    return null;
  }
}
