'use client';

import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsStaff } from '@/store/auth.slice';
import { useProfileLogic } from '@/features/users/hooks/useProfileLogic';
import { MobileNavDrawer } from './MobileNavDrawer';
import { ICity } from '@/common/types';

interface HeaderClientProps {
  cityOptions: { label: string; href: string }[];
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ cityOptions }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const user = useSelector(selectCurrentUser);
  const isStaff = useSelector(selectIsStaff);
  const { handleLogout } = useProfileLogic();

  return (
    <>
      {/* Burger Button - visible only on mobile/tablet */}
      <button 
        onClick={() => setIsDrawerOpen(true)}
        className="lg:hidden p-2 text-brand-navy hover:bg-gray-100 rounded-xl transition-colors"
        aria-label="Menu"
      >
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      </button>

      <MobileNavDrawer 
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        user={user}
        onLogout={handleLogout}
        isStaff={isStaff}
        cityOptions={cityOptions}
      />
    </>
  );
};
