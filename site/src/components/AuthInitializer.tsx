'use client';

import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetMeQuery } from '@/services/features/auth.api';
import { setCredentials, logout, selectIsAuthenticated, setInitialized } from '@/store/auth.slice';

export const AuthInitializer = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  
  // 1. Fetch fresh user data from server via HttpOnly cookie
  // This verifies if the persisted session is still valid on the server
  const { data: user, isError } = useGetMeQuery(undefined, {
    skip: false, 
  });

  useEffect(() => {
    if (user) {
      // Always sync fresh server data to Redux
      dispatch(setCredentials({ user }));
    } else if (isError) {
      // If server says unauthorized, but Redux thinks we are logged in,
      // it means the cookie expired or was deleted -> Force logout
      if (isAuthenticated) {
        dispatch(logout());
      } else {
        dispatch(setInitialized());
      }
    }
  }, [user, isError, dispatch, isAuthenticated]);

  return <>{children}</>;
};
