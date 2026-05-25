import { api } from '../api';
import { ILoginRequest, ILoginResponse, IRegisterRequest, IRegisterBusinessRequest } from '@/common/types/api';
import { ApiTagTypes } from '../tags.enum';
import { IUser } from '@/common/types/users';

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<ILoginResponse, ILoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: [ApiTagTypes.USER],
    }),
    register: builder.mutation<void, IRegisterRequest>({
      query: (userData) => ({
        url: '/auth/register',
        method: 'POST',
        body: userData,
      }),
    }),
    registerBusiness: builder.mutation<void, IRegisterBusinessRequest>({
      query: (businessData) => ({
        url: '/auth/register-business',
        method: 'POST',
        body: businessData,
      }),
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
    }),
    getMe: builder.query<IUser, void>({
      query: () => ({
        url: '/auth/me',
        method: 'GET',
      }),
      providesTags: [ApiTagTypes.USER],
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useRegisterBusinessMutation, useLogoutMutation, useGetMeQuery } = authApi;
