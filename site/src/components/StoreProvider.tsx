'use client';

import { useRef } from 'react';
import { Provider } from 'react-redux';
import { makeStore, AppStore } from '@/store';
import { setupListeners } from '@reduxjs/toolkit/query';

export function StoreProvider({ 
  children,
  initialState
}: { 
  children: React.ReactNode;
  initialState?: any;
}) {
  const storeRef = useRef<AppStore>(null);
  
  if (!storeRef.current) {
    storeRef.current = makeStore(initialState);
    setupListeners(storeRef.current.dispatch);
  }

  return <Provider store={storeRef.current}>{children}</Provider>;
}
