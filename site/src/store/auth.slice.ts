import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ILoginResponse } from '@/common/types/api';

interface AuthState {
  token: string | null;
  user: ILoginResponse['user'] | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
}

const initialState: AuthState = {
  token: null,
  user: null,
  isAuthenticated: false,
  isInitialized: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<any>
    ) => {
      const userData = action.payload?.user || action.payload;
      
      if (userData && typeof userData === 'object' && userData.email) {
        state.user = userData;
        state.isAuthenticated = true;
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(userData));
        }
      }
      state.isInitialized = true;
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isInitialized = true;
      if (typeof window !== 'undefined') {
        localStorage.clear(); // Clear everything to be safe
      }
    },
    setInitialized: (state) => {
      state.isInitialized = true;
    }
  },
});

export const { setCredentials, logout, setInitialized } = authSlice.actions;

export default authSlice.reducer;

export const selectCurrentUser = (state: { auth: AuthState }) => state.auth.user;
export const selectIsAuthenticated = (state: { auth: AuthState }) => state.auth.isAuthenticated;
export const selectIsAuthInitialized = (state: { auth: AuthState }) => state.auth.isInitialized;
export const selectUserRole = (state: { auth: AuthState }) => state.auth.user?.role;
export const selectIsOwner = (state: { auth: AuthState }) => state.auth.user?.role === 'owner';
export const selectIsAdmin = (state: { auth: AuthState }) => state.auth.user?.role === 'admin';
export const selectIsEmployee = (state: { auth: AuthState }) => state.auth.user?.role === 'employee';
export const selectIsStaff = (state: { auth: AuthState }) => 
  ['owner', 'employee', 'admin'].includes(state.auth.user?.role || '');
