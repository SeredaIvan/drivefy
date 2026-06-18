import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { ICollectionResponse, IApiResponse, PayoutMethod } from '@common';
import { ICompany } from '@/common/types/companies';

export interface ICreateCompanyRequest {
  name: string;
  address?: string;
  email?: string;
  phone?: string;
}

export interface IUpdateCompanyRequest {
  name?: string;
  address?: string;
  phone?: string;
  logoUrl?: string;
  payoutMethod?: PayoutMethod;
  payoutCardNumber?: string;
  payoutIban?: string;
  payoutCardHolder?: string;
}

export const companiesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCompanies: builder.query<ICollectionResponse<ICompany>, void>({
      query: () => '/companies',
      providesTags: [ApiTagTypes.COMPANY],
    }),
    getMyCompany: builder.query<IApiResponse<ICompany>, void>({
      query: () => '/companies/my',
      providesTags: [ApiTagTypes.COMPANY],
    }),
    createCompany: builder.mutation<IApiResponse<ICompany>, ICreateCompanyRequest>({
      query: (body) => ({
        url: '/companies',
        method: 'POST',
        body,
      }),
      invalidatesTags: [ApiTagTypes.COMPANY, ApiTagTypes.USER],
    }),
    updateCompany: builder.mutation<
      IApiResponse<ICompany>,
      { id: number; data: IUpdateCompanyRequest }
    >({
      query: ({ id, data }) => ({
        url: `/companies/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: [ApiTagTypes.COMPANY],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetCompaniesQuery,
  useGetMyCompanyQuery,
  useCreateCompanyMutation,
  useUpdateCompanyMutation,
} = companiesApi;
