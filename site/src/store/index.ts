import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { 
  persistStore, 
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER, 
} from 'redux-persist';
import storage from 'redux-persist/lib/storage'; // defaults to localStorage for web
import { api } from '../services/api';
import authReducer from './auth.slice';
import favoritesReducer from './favorites.slice';

import { Persistor } from 'redux-persist';

const rootReducer = combineReducers({
  [api.reducerPath]: api.reducer,
  auth: authReducer,
  favorites: favoritesReducer,
});

export interface ExtendedAppStore extends ReturnType<typeof configureStore> {
  __persistor?: Persistor;
}

export const makeStore = (preloadedState?: Partial<RootState>) => {
  const isServer = typeof window === 'undefined';
  
  if (isServer) {
    // If it's on the server side, create a regular store
    return configureStore({
      reducer: rootReducer,
      preloadedState: preloadedState as any, // RTK preloadedState type is strict, casting here is acceptable
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware().concat(api.middleware),
    });
  } else {
    // If it's on the client side, create a persisted store
    const persistConfig = {
      key: 'root',
      storage,
      whitelist: ['auth', 'favorites'], // Only persist the auth and favorites slices
    };

    const persistedReducer = persistReducer(persistConfig, rootReducer);

    const store = configureStore({
      reducer: persistedReducer,
      preloadedState: preloadedState as any,
      middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
          serializableCheck: {
            ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
          },
        }).concat(api.middleware),
    }) as ExtendedAppStore;

    store.__persistor = persistStore(store);

    return store;
  }
};

export type RootState = ReturnType<typeof rootReducer>;
export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];
