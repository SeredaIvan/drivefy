import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import { UserRole } from '@/common/constants/roles';

const JWT_SECRET = process.env.JWT_SECRET || 'secretKey';

export interface DecodedToken {
  id: number;
  email: string;
  role: UserRole;
  name?: string;
  companyId?: number;
  iat: number;
  exp: number;
}

/**
 * Verifies and decodes a JWT token on the server side.
 * Works in both Node.js and Edge runtime.
 */
export async function verifyToken(token: string): Promise<DecodedToken | null> {
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    
    return {
      id: payload.sub ? Number(payload.sub) : 0,
      email: payload.email as string,
      role: payload.role as UserRole,
      name: payload.name as string,
      companyId: payload.companyId as number,
      iat: payload.iat as number,
      exp: payload.exp as number,
    };
  } catch (error) {
    return null;
  }
}

/**
 * Gets the current session from cookies on the server side.
 */
export async function getServerSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) return null;
  return verifyToken(token);
}
