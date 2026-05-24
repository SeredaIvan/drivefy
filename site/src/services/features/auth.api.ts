import { api } from '../api';
import { ILoginRequest, ILoginResponse, IRegisterRequest } from '@/common/types/api';
import { ApiTagTypes } from '../tags.enum';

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
    registerBusiness: builder.mutation<void, any>({
      query: (data) => ({
        url: '/auth/register-business',
        method: 'POST',
        body: data,
      }),
    }),
    logout: builder.mutation<void, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: [ApiTagTypes.USER],
    }),
    getMe: builder.query<any, void>({
      query: () => ({
        url: '/auth/me',
        method: 'GET',
      }),
      providesTags: [ApiTagTypes.USER],
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useRegisterBusinessMutation, useLogoutMutation, useGetMeQuery } = authApi;
