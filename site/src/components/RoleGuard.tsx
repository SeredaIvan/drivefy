'use client';

import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';
import { selectCurrentUser, selectIsAuthenticated } from '@/store/auth.slice';
import { UserRole } from '@/common/constants/roles';
import { RootState } from '@/store';

interface RoleGuardProps {
  children: React.ReactNode;
  allowedRoles: UserRole[] | UserRole; // Can pass an array or a single role
  redirectTo?: string;
}

/**
 * A centralized guard component that restricts access based on user roles.
 */
export const RoleGuard: React.FC<RoleGuardProps> = ({ 
  children, 
  allowedRoles, 
  redirectTo = '/' 
}) => {
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isHydrated = useSelector((state: RootState) => (state as any)._persist?.rehydrated ?? true);
  const router = useRouter();

  const rolesArray = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  const isGuestAllowed = rolesArray.includes(UserRole.GUEST);

  useEffect(() => {
    // 1. If it's a guest-allowed page, don't redirect
    if (isGuestAllowed) return;

    // 2. Wait for initialization before redirecting
    if (!isHydrated) return;

    // 3. If not authenticated and guest not allowed, go to login
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    // 4. If authenticated but role not in allowed list, redirect
    if (user && !rolesArray.includes(user.role as UserRole)) {
      router.push(redirectTo);
    }
  }, [user, isAuthenticated, isHydrated, rolesArray, router, redirectTo, isGuestAllowed]);

  // Handle rendering logic
  if (isGuestAllowed) return <>{children}</>;

  // While initializing OR checking access, show loading
  if (!isHydrated || (isAuthenticated && user && !rolesArray.includes(user.role as UserRole))) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-brand-light-gray">
        <div className="animate-pulse text-brand-navy font-bold text-xl">
          Перевірка доступу...
        </div>
      </div>
    );
  }

  // If check is complete but user is NOT authenticated, redirect logic in useEffect handles it.
  // We return null here to avoid rendering content before redirection happens.
  if (!isAuthenticated || !user) {
    return null;
  }

  return <>{children}</>;
};
