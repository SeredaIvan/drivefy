import React, { PropsWithChildren } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { api } from '@/services/api';
import authReducer from '@/store/auth.slice';
import favoritesReducer from '@/store/favorites.slice';

const rootReducer = combineReducers({
  [api.reducerPath]: api.reducer,
  auth: authReducer,
  favorites: favoritesReducer,
});

export type TestPootState = ReturnType<typeof rootReducer>;

/**
 * Builds a non-persisted store (no redux-persist) for tests, with optional
 * preloaded slice state.
 */
export const makeTestStore = (preloadedState?: Partial<TestPootState>) =>
  configureStore({
    reducer: rootReducer,
    preloadedState: preloadedState as never,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }).concat(api.middleware),
  });

export type TestStore = ReturnType<typeof makeTestStore>;

interface RenderWithStoreOptions extends Omit<RenderOptions, 'wrapper'> {
  preloadedState?: Partial<TestPootState>;
  store?: TestStore;
}

export const renderWithStore = (
  ui: React.ReactElement,
  { preloadedState, store = makeTestStore(preloadedState), ...options }: RenderWithStoreOptions = {},
) => {
  const Wrapper = ({ children }: PropsWithChildren) => (
    <Provider store={store}>{children}</Provider>
  );
  return { store, ...render(ui, { wrapper: Wrapper, ...options }) };
};

export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
