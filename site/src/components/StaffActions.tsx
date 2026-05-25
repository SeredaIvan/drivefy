'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { selectIsStaff } from '@/store/auth.slice';

/**
 * Client component to render workspace link for staff members.
 * Isolated to prevent hydration issues in SSR Header.
 */
export const StaffActions = () => {
  const [mounted, setMounted] = useState(false);
  const isStaff = useSelector(selectIsStaff);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Show nothing on server or if not staff
  if (!mounted || !isStaff) return null;

  return (
    <Link
      href="/workspace"
      className="text-brand-accent font-bold hover:underline ml-2"
    >
      Воркспейс
    </Link>
  );
};
