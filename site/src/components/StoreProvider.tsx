'use client';

import { useRef, useState, useEffect } from 'react';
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
  const [isMounted, setIsMounted] = useState(false);
  
  if (!storeRef.current) {
    storeRef.current = makeStore(initialState);
    setupListeners(storeRef.current.dispatch);
  }

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Type safe access to __persistor added in makeStore
  const persistor = (storeRef.current as any)?.__persistor as Persistor | undefined;

  // IMPORTANT: For SSR/Hydration stability in Next.js, we must ensure
  // that the initial client render matches the server render.
  // PersistGate with loading={null} blocks rendering on the client, 
  // causing a massive hydration mismatch if not handled carefully.
  
  return (
    <Provider store={storeRef.current}>
      {persistor && isMounted ? (
        <PersistGate loading={null} persistor={persistor}>
          {children}
        </PersistGate>
      ) : (
        /* During SSR and initial Hydration, we render children directly */
        children
      )}
    </Provider>
  );
}
