'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsAuthInitialized } from '@/store/auth.slice';
import { usePermission, Permission } from '@/common/permissions';
import { useProfileLogic } from '@/features/users/hooks/useProfileLogic';
import { MobileNavDrawer } from './MobileNavDrawer';
import { ICity, IUser } from '@common';
import { RootState } from '@/store';
import { HeartOutlined } from '@ant-design/icons';
import { selectFavoritesItems, selectIsFavoritesRehydrated } from '@/store/favorites.slice';

interface HeaderClientProps {
  cityOptions: { label: string; href: string }[];
  initialUser?: Partial<IUser> | null;
  initialIsStaff?: boolean;
}

export const HeaderClient: React.FC<HeaderClientProps> = ({
  cityOptions,
  initialUser = null,
  initialIsStaff = false,
}) => {
  const [mounted, setMounted] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const userStore = useSelector(selectCurrentUser);
  const isStaffStore = usePermission(Permission.ACCESS_WORKSPACE);
  const isInitialized = useSelector(selectIsAuthInitialized);

  const favoritesCount = useSelector(selectFavoritesItems).length;
  const isFavoritesRehydrated = useSelector(selectIsFavoritesRehydrated);
  const { handleLogout } = useProfileLogic();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Use store data only after initialization, otherwise fall back to SSR props
  const user = mounted && isInitialized ? userStore : initialUser;
  const isStaff = mounted && isInitialized ? isStaffStore : initialIsStaff;

  return (
    <div className="flex items-center gap-4 lg:hidden">
      {/* Favorites Button */}
      <Link
        href="/favorites"
        className="relative p-2 text-brand-navy hover:bg-gray-100 rounded-xl transition-colors"
      >
        <HeartOutlined className="text-2xl" />
        {mounted && isFavoritesRehydrated && favoritesCount > 0 && (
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
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M4 6h16M4 12h16m-7 6h7"
          />
        </svg>
      </button>

      <MobileNavDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        user={user as IUser | null}
        onLogout={handleLogout}
        isStaff={isStaff}
        cityOptions={cityOptions}
      />
    </div>
  );
};
