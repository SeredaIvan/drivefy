'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsStaff } from '@/store/auth.slice';
import { useProfileLogic } from '@/features/users/hooks/useProfileLogic';
import { MobileNavDrawer } from './MobileNavDrawer';
import { ICity } from "@common";
import { RootState } from '@/store';
import { HeartOutlined } from '@ant-design/icons';

interface HeaderClientProps {
  cityOptions: { label: string; href: string }[];
}

export const HeaderClient: React.FC<HeaderClientProps> = ({ cityOptions }) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const user = useSelector(selectCurrentUser);
  const isStaff = useSelector(selectIsStaff);
  const favoritesCount = useSelector((state: RootState) => state.favorites.items.length);
  const { handleLogout } = useProfileLogic();

  return (
    <div className="flex items-center gap-4 lg:hidden">
      {/* Favorites Button */}
      <Link href="/favorites" className="relative p-2 text-brand-navy hover:bg-gray-100 rounded-xl transition-colors">
        <HeartOutlined className="text-2xl" />
        {favoritesCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-brand-accent text-white text-[10px] font-bold flex items-center justify-center rounded-full">
            {favoritesCount}
          </span>
        )}
      </Link>

      {/* Burger Button - visible only on mobile/tablet */}
      <button 
        onClick={() => setIsDrawerOpen(true)}
        className="p-2 text-brand-navy hover:bg-gray-100 rounded-xl transition-colors"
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
    </div>
  );
};
