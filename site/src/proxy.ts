import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
import { UserRole } from '@common';

// Define route patterns
const WORKSPACE_PREFIX = '/workspace';
const AUTH_ROUTES = ['/login', '/register'];

// IMPORTANT: Ensure this matches your backend's JWT_SECRET
const JWT_SECRET = process.env.JWT_SECRET || 'secretKey';

// Inline verify logic to minimize import issues in Middleware (Edge Runtime)
async function verify(token: string) {
  try {
    const secret = new TextEncoder().encode(JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    return payload;
  } catch (err) {
    console.error('JWT Verification failed in Middleware:', err);
    return null;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;

  // 1. Handle Workspace Protection
  if (pathname.startsWith(WORKSPACE_PREFIX)) {
    // No token -> go to login
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const payload = await verify(token);

    // Invalid token -> go to login
    if (!payload) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const userRole = payload.role as string;
    const staffRoles = [UserRole.EMPLOYEE, UserRole.OWNER, UserRole.ADMIN];
    const managerRoles = [UserRole.OWNER, UserRole.ADMIN];

    // Global check for /workspace
    if (!staffRoles.includes(userRole as UserRole)) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    // Stricter check for /workspace/employees (Managers only)
    if (
      pathname.startsWith(`${WORKSPACE_PREFIX}/employees`) &&
      !managerRoles.includes(userRole as UserRole)
    ) {
      return NextResponse.redirect(new URL(WORKSPACE_PREFIX, request.url));
    }

    return NextResponse.next();
  }

  // 2. Prevent Authenticated Users from visiting Login/Register
  if (
    AUTH_ROUTES.some((route) => pathname.startsWith(route)) &&
    !pathname.startsWith('/register/owner')
  ) {
    if (token) {
      const payload = await verify(token);
      if (payload) {
        const isStaff = [UserRole.EMPLOYEE, UserRole.OWNER, UserRole.ADMIN].includes(
          payload.role as UserRole,
        );
        const redirectUrl = isStaff ? '/workspace' : '/';
        return NextResponse.redirect(new URL(redirectUrl, request.url));
      }
    }
  }

  return NextResponse.next();
}

/**
 * Configure middleware to match only relevant paths for performance.
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};
