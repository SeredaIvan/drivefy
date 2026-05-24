'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetMeQuery } from '@/services/features/auth.api';
import { setCredentials, logout, selectIsAuthenticated } from '@/store/auth.slice';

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
          }
        }
      } catch (e) {
        console.error('Failed to parse stored user', e);
      }
    }
  }, [dispatch, isAuthenticated]);

  // 2. Fetch fresh user data from server via HttpOnly cookie
  const { data: user, isError } = useGetMeQuery(undefined, {
    // Only run if we don't have a user yet or always to keep it fresh
    skip: false, 
  });

  useEffect(() => {
    if (user) {
      // Always sync server data to Redux and localStorage
      dispatch(setCredentials({ user }));
    } else if (isError && isAuthenticated) {
      // Only logout if we thought we were logged in but server says the cookie is invalid/missing
      dispatch(logout());
    }
  }, [user, isError, dispatch, isAuthenticated]);

  return <>{children}</>;
};
