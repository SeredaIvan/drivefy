'use client';

import { useRef } from 'react';
import { Provider } from 'react-redux';
import { makeStore, AppStore, RootState } from '@/store';
import { setupListeners } from '@reduxjs/toolkit/query';
import { PersistGate } from 'redux-persist/integration/react';
import { Persistor } from 'redux-persist';

export function StoreProvider({ 
  children,
  initialState
}: { 
  children: React.ReactNode;
  initialState?: RootState;
}) {
  const storeRef = useRef<AppStore | null>(null);
  
  if (!storeRef.current) {
    storeRef.current = makeStore(initialState);
    setupListeners(storeRef.current.dispatch);
  }

  // Type safe access to __persistor added in makeStore
  const persistor = (storeRef.current as any)?.__persistor as Persistor | undefined;

  return (
    <Provider store={storeRef.current}>
      {persistor ? (
        <PersistGate loading={null} persistor={persistor}>
          {children}
        </PersistGate>
      ) : (
        children
      )}
    </Provider>
  );
}
