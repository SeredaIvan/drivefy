import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ILoginResponse } from '@/common/types/api';

interface AuthState {
  token: string | null;
  user: ILoginResponse['user'] | null;
  isAuthenticated: boolean;
}

const getUserFromStorage = () => {
  if (typeof window === 'undefined') return null;
  
  try {
    const user = localStorage.getItem('user');
    if (!user || user === 'undefined') return null;
    return JSON.parse(user);
  } catch (error) {
    console.error('Error parsing user from localStorage:', error);
    return null;
  }
};

const initialState: AuthState = {
  token: null,
  user: null,
  isAuthenticated: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<any>
    ) => {
      // Handle both { user: ... } and direct user object
      const user = action.payload?.user || action.payload;
      
      if (user && typeof user === 'object' && user.email) {
        state.user = user;
        state.isAuthenticated = true;
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(user));
        }
      } else {
        console.warn('Invalid user data in setCredentials:', action.payload);
      }
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      if (typeof window !== 'undefined') {
        localStorage.removeItem('user');
      }
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;

export default authSlice.reducer;

export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
