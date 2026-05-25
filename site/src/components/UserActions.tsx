'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectCurrentUser } from '@/store/auth.slice';
import { Button } from './ui/Button';

/**
 * Client component to handle user authentication UI (Profile or Login/Register).
 * Isolated to prevent hydration issues in SSR Header.
 */
export const UserActions = () => {
  const [mounted, setMounted] = useState(false);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);

  useEffect(() => {
    setMounted(true);
  }, []);

  // While checking on client or during SSR, render a placeholder
  if (!mounted) {
    return <div className="w-[240px] h-[48px]" />; 
  }

  if (isAuthenticated && user) {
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
      <Link href="/login" className="text-[16px] font-bold text-brand-navy hover:text-brand-accent transition-colors">Вхід</Link>
      <Button width="180px" height="48px" className="text-[16px]" link="/register">Зареєструватися</Button>
    </div>
  );
};
