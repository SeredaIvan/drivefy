'use client';

import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetMeQuery } from '@/services/features/auth.api';
import { useSyncFavoritesMutation } from '@/services/features/favorites.api';
import { setCredentials, logout, selectIsAuthenticated, setInitialized } from '@/store/auth.slice';
import { setFavorites, selectFavoritesItems } from '@/store/favorites.slice';
import { RootState } from '@/store';

export const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const localFavorites = useSelector(selectFavoritesItems);
  const hasSynced = useRef(false);
  
  // 1. Fetch fresh user data from server via HttpOnly cookie
  // This verifies if the persisted session is still valid on the server
  const { data: userResponse, isError } = useGetMeQuery(undefined, {
    skip: false, 
  });

  const [syncFavorites] = useSyncFavoritesMutation();

  useEffect(() => {
    if (userResponse?.data) {
      // Always sync fresh server data to Redux
      dispatch(setCredentials(userResponse.data));

      // Sync favorites if not synced yet in this session
      if (!hasSynced.current) {
        hasSynced.current = true;
        syncFavorites(localFavorites)
          .unwrap()
          .then((mergedFavorites) => {
            dispatch(setFavorites(mergedFavorites));
          })
          .catch((err) => console.error('Failed to sync favorites', err));
      }
    } else if (isError) {
      // If server says unauthorized, but Redux thinks we are logged in,
      // it means the cookie expired or was deleted -> Force logout
      if (isAuthenticated) {
        dispatch(logout());
      } else {
        dispatch(setInitialized());
      }
      hasSynced.current = false;
    }
  }, [userResponse, isError, dispatch, isAuthenticated, syncFavorites, localFavorites]);

  return <>{children}</>;
};
