'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSelector } from 'react-redux';
import {
  selectIsAuthenticated,
  selectCurrentUser,
  selectIsAuthInitialized,
} from '@/store/auth.slice';
import { Button } from './ui/Button';
import { IUser } from '@common';
import { NavLink } from './ui/NavLink';
import { HeartOutlined, UserOutlined } from '@ant-design/icons';
import { selectFavoritesItems, selectIsFavoritesRehydrated } from '@/store/favorites.slice';
import { getFullImageUrl } from '@/common/utils/image.utils';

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
  const favoritesCount = useSelector(selectFavoritesItems).length;
  const isFavoritesRehydrated = useSelector(selectIsFavoritesRehydrated);

  useEffect(() => {
    setMounted(true);
  }, []);
  // Determine current auth state (Prefer Redux after initialization, otherwise use SSR)
  const isAuth = mounted && isInitialized ? isAuthenticatedStore : !!initialUser;
  const currentUser = mounted && isInitialized ? userStore : initialUser;

  const renderFavorites = () => (
    <Link
      href="/favorites"
      className="relative w-12 h-12 flex items-center justify-center bg-gray-50 hover:bg-gray-100 rounded-full transition-all hover:scale-105"
      title="Збережені авто"
    >
      <HeartOutlined className="text-[22px] text-brand-navy" />
      {mounted && isFavoritesRehydrated && favoritesCount > 0 && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-brand-accent text-white text-[11px] font-bold flex items-center justify-center rounded-full border-2 border-white shadow-sm">
          {favoritesCount}
        </span>
      )}
    </Link>
  );

  if (isAuth && currentUser) {
    return (
      <div className="flex items-center gap-4">
        {renderFavorites()}
        <Link
          href="/profile"
          className="w-12 h-12 flex items-center justify-center bg-gray-50 hover:bg-gray-100 rounded-full transition-all hover:scale-105 border-[2px] border-[#171717] overflow-hidden"
          title="Профіль"
        >
          {currentUser.avatarUrl ? (
            <Image
              src={getFullImageUrl(currentUser.avatarUrl)}
              alt="Профіль"
              width={48}
              height={48}
              unoptimized
              className="w-full h-full object-cover"
            />
          ) : (
            <UserOutlined className="text-[22px] text-brand-navy" />
          )}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-8">
      {renderFavorites()}
      <div className="flex items-center gap-6">
        <NavLink href="/login" className="text-[16px] font-bold text-brand-navy transition-colors">
          Вхід
        </NavLink>
        <Button width="180px" height="48px" className="text-[16px]" link="/register">
          Зареєструватися
        </Button>
      </div>
    </div>
  );
};
