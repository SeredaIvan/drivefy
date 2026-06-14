import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { logout } from './auth.slice';
import { RootState } from './index';
import { REHYDRATE } from 'redux-persist';

export interface FavoritesState {
  items: string[]; // array of carIds
  isRehydrated: boolean;
}

const initialState: FavoritesState = {
  items: [],
  isRehydrated: false,
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    toggleFavorite: (state, action: PayloadAction<string>) => {
      const carId = action.payload;
      if (!Array.isArray(state.items)) {
        state.items = [carId];
        return;
      }
      const index = state.items.indexOf(carId);
      if (index !== -1) {
        state.items.splice(index, 1);
      } else {
        state.items.push(carId);
      }
    },
    setFavorites: (state, action: PayloadAction<string[]>) => {
      state.items = Array.isArray(action.payload) ? action.payload : [];
    },
    clearFavorites: (state) => {
      state.items = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(REHYDRATE, (state, action: any) => {
      // When rehydration happens, we mark it as done
      // and ensure items is an array
      if (action.key === 'root' && action.payload?.favorites) {
        state.items = Array.isArray(action.payload.favorites.items)
          ? action.payload.favorites.items
          : [];
      }
      state.isRehydrated = true;
    });
  },
});

export const { toggleFavorite, setFavorites, clearFavorites } = favoritesSlice.actions;

export const selectFavoritesItems = (state: RootState) => {
  return Array.isArray(state.favorites?.items) ? state.favorites.items : [];
};

export const selectIsFavoritesRehydrated = (state: RootState) => state.favorites.isRehydrated;

export default favoritesSlice.reducer;
