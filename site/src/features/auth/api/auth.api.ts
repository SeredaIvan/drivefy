import { api } from '@/services/api';
import { ILoginRequest, ILoginResponse, IRegisterRequest, IRegisterBusinessRequest, IApiResponse } from '@/common/types/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { IUser } from '@/common/types/users';

export const authApi = api.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<IApiResponse<ILoginResponse>, ILoginRequest>({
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
    getMe: builder.query<IApiResponse<IUser>, void>({
      query: () => ({
        url: '/auth/me',
        method: 'GET',
      }),
      providesTags: [ApiTagTypes.USER],
    }),
  }),
});

export const { useLoginMutation, useRegisterMutation, useRegisterBusinessMutation, useLogoutMutation, useGetMeQuery } = authApi;
