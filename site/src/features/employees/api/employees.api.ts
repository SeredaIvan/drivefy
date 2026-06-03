import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { IPaginatedResponse, ICreateEmployeeRequest, IApiResponse, ISearchQuery } from '@/common/types/api';
import { IEmployee } from '@/common/types/users';

export interface IUserQuery extends ISearchQuery {
  role?: string;
}

export const employeesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyEmployees: builder.query<IPaginatedResponse<IEmployee>, IUserQuery | void>({
      query: (params) => ({
        url: '/users/company-employees',
        params: params || {},
      }),
      providesTags: [ApiTagTypes.USER],
    }),
    createEmployee: builder.mutation<IApiResponse<IEmployee>, ICreateEmployeeRequest>({
      query: (body) => ({
        url: '/users/employee',
        method: 'POST',
        body,
      }),
      invalidatesTags: [ApiTagTypes.USER],
    }),
    updateEmployee: builder.mutation<IApiResponse<IEmployee>, { id: number; body: Partial<ICreateEmployeeRequest> }>({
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
  overrideExisting: false,
});

export const {
  useGetCompanyEmployeesQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
} = employeesApi;
