'use client';

import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetMeQuery } from '@/services/features/auth.api';
import { useSyncFavoritesMutation } from '@/services/features/favorites.api';
import { setCredentials, logout, selectIsAuthenticated, setInitialized, selectIsAuthInitialized } from '@/store/auth.slice';
import { setFavorites, selectFavoritesItems, selectIsFavoritesRehydrated } from '@/store/favorites.slice';
import { RootState } from '@/store';

export const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAuthInitialized = useSelector(selectIsAuthInitialized);
  const localFavorites = useSelector(selectFavoritesItems);
  const isFavoritesRehydrated = useSelector(selectIsFavoritesRehydrated);
  const hasSynced = useRef(false);
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. Fetch fresh user data from server via HttpOnly cookie
  const { data: userResponse, isError, isLoading } = useGetMeQuery(undefined, {
    skip: !mounted, // Only fetch on client
  });

  const [syncFavorites] = useSyncFavoritesMutation();

  useEffect(() => {
    if (!mounted || !isFavoritesRehydrated) return;

    if (userResponse?.data) {
      // Always sync fresh server data to Redux
      dispatch(setCredentials(userResponse.data));

      // Sync favorites if not synced yet in this session
      if (!hasSynced.current && isFavoritesRehydrated) {
        hasSynced.current = true;
        syncFavorites(localFavorites)
          .unwrap()
          .then((response: any) => {
            // Handle both raw array and wrapped object { items: [], total: ... }
            const mergedFavorites = Array.isArray(response) ? response : (response?.items || []);
            dispatch(setFavorites(mergedFavorites));
          })
          .catch((err) => {
            console.error('Failed to sync favorites', err);
            hasSynced.current = false; // Allow retry
          });
      }
    } else if (isError) {
      // If server says unauthorized, but Redux thinks we are logged in,
      // it means the cookie expired or was deleted -> Force logout
      if (isAuthenticated) {
        dispatch(logout());
      } else {
        dispatch(setInitialized());
      }
    }
  }, [userResponse, isError, dispatch, isAuthenticated, syncFavorites, localFavorites, mounted, isFavoritesRehydrated]);

  return <>{children}</>;
};
