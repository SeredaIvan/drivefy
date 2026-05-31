import { api } from '../api';
import { ApiTagTypes } from '../tags.enum';
import { IPaginatedResponse, ICreateEmployeeRequest } from '@/common/types/api';
import { IEmployee } from '@/common/types/users';

export interface IUserQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export const usersApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyEmployees: builder.query<IPaginatedResponse<IEmployee>, IUserQuery | void>({
      query: (params) => ({
        url: '/users/company-employees',
        params: params || {},
      }),
      providesTags: [ApiTagTypes.USER],
    }),
    createEmployee: builder.mutation<IEmployee, ICreateEmployeeRequest>({
      query: (body) => ({
        url: '/users/employee',
        method: 'POST',
        body,
      }),
      invalidatesTags: [ApiTagTypes.USER],
    }),
    updateEmployee: builder.mutation<IEmployee, { id: number; body: Partial<ICreateEmployeeRequest> }>({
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
