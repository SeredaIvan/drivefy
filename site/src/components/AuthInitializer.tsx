'use client';

import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetMeQuery } from '@/services/features/auth.api';
import { useSyncFavoritesMutation } from '@/services/features/favorites.api';
import { setCredentials, logout, selectIsAuthenticated, setInitialized, selectIsAuthInitialized } from '@/store/auth.slice';
import { setFavorites, selectFavoritesItems, selectIsFavoritesRehydrated } from '@/store/favorites.slice';
import { RootState } from '@/store';

export const AuthInitializer = ({ 
  children,
  initialHasToken = false
}: { 
  children: React.ReactNode;
  initialHasToken?: boolean;
}) => {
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
  // Only fetch if we are on client AND the server indicated a token exists
  const { data: userResponse, isError, isLoading } = useGetMeQuery(undefined, {
    skip: !mounted || !initialHasToken, 
  });

  const [syncFavorites] = useSyncFavoritesMutation();

  useEffect(() => {
    if (!mounted || !isFavoritesRehydrated) return;

    // If no token cookie was found on the server, the session is gone. Clear any
    // stale persisted auth state (otherwise the UI shows "logged in" while every
    // cookie-guarded request — e.g. payments/create-intent — returns 401).
    if (!initialHasToken) {
      if (isAuthenticated) {
        dispatch(logout());
      } else {
        dispatch(setInitialized());
      }
      return;
    }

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
