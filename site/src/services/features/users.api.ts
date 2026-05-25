import { api } from '../api';
import { ApiTagTypes } from '../tags.enum';
import { IPaginatedResponse } from '@/common/types/api';

export interface IUserQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
}

export const usersApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyEmployees: builder.query<IPaginatedResponse<any>, IUserQuery | void>({
      query: (params) => ({
        url: '/users/company-employees',
        params: params || {},
      }),
      providesTags: [ApiTagTypes.USER],
    }),
    createEmployee: builder.mutation<any, any>({
      query: (body) => ({
        url: '/users/employee',
        method: 'POST',
        body,
      }),
      invalidatesTags: [ApiTagTypes.USER],
    }),
    updateEmployee: builder.mutation<any, { id: number; body: any }>({
      query: ({ id, body }) => ({
        url: `/users/employee/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [ApiTagTypes.USER],
    }),
    deleteEmployee: builder.mutation<void, number>({
      query: (id) => ({
        url: `/users/employee/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [ApiTagTypes.USER],
    }),
  }),
});

export const {
  useGetCompanyEmployeesQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
} = usersApi;
