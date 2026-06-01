'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectCurrentUser, selectIsAuthInitialized } from '@/store/auth.slice';
import { Button } from './ui/Button';
import { IUser } from '@/common/types/users';
import { NavLink } from './ui/NavLink';

interface Props {
  initialUser?: Partial<IUser> | null;
}

/**
 * Client component to handle user authentication UI (Profile or Login/Register).
 * Uses initialUser from SSR to prevent hydration mismatches and empty states.
 */
export const UserActions = ({ initialUser = null }: Props) => {
  const [mounted, setMounted] = useState(false);
  
  const isAuthenticatedStore = useSelector(selectIsAuthenticated);
  const userStore = useSelector(selectCurrentUser);
  const isInitialized = useSelector(selectIsAuthInitialized);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Determine current auth state (Prefer Redux after initialization, otherwise use SSR)
  const isAuth = mounted && isInitialized ? isAuthenticatedStore : !!initialUser;
  const currentUser = mounted && isInitialized ? userStore : initialUser;

  if (isAuth && currentUser) {
    return (
      <Link href="/profile" className="flex items-center justify-center transition-transform hover:scale-105">
        <Image 
          src="/account.svg" 
          alt="Профіль" 
          width={48} 
          height={48} 
          className="w-12 h-12"
        />
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-6">
      <NavLink href="/login" className="text-[16px] font-bold text-brand-navy transition-colors">Вхід</NavLink>
      <Button width="180px" height="48px" className="text-[16px]" link="/register">Зареєструватися</Button>
    </div>
  );
};
