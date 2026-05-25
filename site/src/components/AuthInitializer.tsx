'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetMeQuery } from '@/services/features/auth.api';
import { setCredentials, logout, selectIsAuthenticated, setInitialized } from '@/store/auth.slice';

export const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  
  // 1. On mount, try to load from localStorage for immediate UI update
  useEffect(() => {
    if (typeof window !== 'undefined' && !isAuthenticated) {
      try {
        const storedUser = localStorage.getItem('user');
        if (storedUser && storedUser !== 'undefined') {
          const user = JSON.parse(storedUser);
          if (user && user.email) {
            dispatch(setCredentials({ user }));
          } else {
            dispatch(setInitialized());
          }
        } else {
          dispatch(setInitialized());
        }
      } catch (e) {
        console.error('Failed to parse stored user', e);
        dispatch(setInitialized());
      }
    }
  }, [dispatch, isAuthenticated]);

  // 2. Fetch fresh user data from server via HttpOnly cookie
  const { data: user, isError, isLoading } = useGetMeQuery(undefined, {
    skip: false, 
  });

  useEffect(() => {
    if (user) {
      // Always sync server data to Redux and localStorage
      dispatch(setCredentials({ user }));
    } else if (isError) {
      if (isAuthenticated) {
        dispatch(logout());
      } else {
        dispatch(setInitialized());
      }
    }
  }, [user, isError, dispatch, isAuthenticated]);

  return <>{children}</>;
};
