import { api } from '../api';
import { ICompany } from '@/common/types/companies';
import { ICreateCompanyRequest, ICollectionResponse, IApiResponse } from '@/common/types/api';
import { ApiTagTypes } from '../tags.enum';

export const companiesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCompanies: builder.query<ICollectionResponse<ICompany>, void>({
      query: () => ({
        url: '/companies',
        method: 'GET',
      }),
      providesTags: [ApiTagTypes.COMPANY],
    }),
    createCompany: builder.mutation<IApiResponse<ICompany>, ICreateCompanyRequest>({
      query: (companyData) => ({
        url: '/companies',
        method: 'POST',
        body: companyData,
      }),
      invalidatesTags: [ApiTagTypes.COMPANY, ApiTagTypes.USER],
    }),
  }),
});

export const { useGetCompaniesQuery, useCreateCompanyMutation } = companiesApi;
