import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { ICollectionResponse, IApiResponse } from '@/common/types/api';

export interface ICompany {
  id: number;
  name: string;
  logoUrl?: string;
  address?: string;
  email?: string;
  phone?: string;
}

export interface ICreateCompanyRequest {
  name: string;
  address?: string;
  email?: string;
  phone?: string;
}

export const companiesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCompanies: builder.query<ICollectionResponse<ICompany>, void>({
      query: () => '/companies',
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
  }),
  overrideExisting: false,
});

export const { useGetCompaniesQuery, useCreateCompanyMutation } = companiesApi;
