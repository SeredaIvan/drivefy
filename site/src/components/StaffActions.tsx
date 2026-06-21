'use client';

import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { selectIsAuthInitialized } from '@/store/auth.slice';
import { usePermission, Permission } from '@/common/permissions';
import { NavLink } from './ui/NavLink';

interface Props {
  initialIsStaff?: boolean;
}

/**
 * Client component to render workspace link for staff members.
 * Uses initialIsStaff for SSR to prevent layout shifts.
 */
export const StaffActions = ({ initialIsStaff = false }: Props) => {
  const [mounted, setMounted] = useState(false);
  const isStaffStore = usePermission(Permission.ACCESS_WORKSPACE);
  const isInitialized = useSelector(selectIsAuthInitialized);

  useEffect(() => {
    setMounted(true);
  }, []);

  // On server or during first hydration pass, use SSR data
  const isStaff = mounted && isInitialized ? isStaffStore : initialIsStaff;

  if (!isStaff) return null;

  return (
    <NavLink
      href="/workspace"
      className="text-brand-accent font-bold hover:underline ml-2"
      activeClassName="underline"
    >
      Воркспейс
    </NavLink>
  );
};
