import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { logout } from './auth.slice';
import { RootState } from './index';

export interface FavoritesState {
  items: string[]; // array of carIds
}

const initialState: FavoritesState = {
  items: [],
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
    builder.addCase(logout, (state) => {
      state.items = [];
    });
  },
});

export const { toggleFavorite, setFavorites, clearFavorites } = favoritesSlice.actions;

export const selectFavoritesItems = (state: RootState) => {
  return Array.isArray(state.favorites?.items) ? state.favorites.items : [];
};

export default favoritesSlice.reducer;
