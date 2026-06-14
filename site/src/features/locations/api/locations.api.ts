import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { IPaginatedResponse, ICollectionResponse, IApiResponse } from '@common';
import { ICity } from '@common';

import { ICompany } from '@/common/types/companies';

export interface IPickupPoint {
  id: number;
  name: string;
  address: string;
  phone: string;
  isSalon: boolean;
  companyId: number;
  company?: ICompany;
  cityId?: number;
  city?: { name: string };
  mapLocation?: string;
  createDate: string;
  updatedDate: string;
}

export interface ICreatePickupPointRequest {
  name: string;
  address: string;
  phone: string;
  isSalon?: boolean;
  cityId?: number;
  cityName?: string;
  mapLocation?: string;
}

export interface IGetPickupPointsQuery {
  page?: number;
  limit?: number;
  search?: string;
  city?: string;
  isSalon?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export const locationsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // Cities
    getCities: builder.query<ICollectionResponse<ICity>, void>({
      query: () => '/cities',
      providesTags: (result) =>
        result?.items
          ? [
              ...result.items.map(({ id }) => ({ type: ApiTagTypes.CITY as const, id })),
              { type: ApiTagTypes.CITY, id: 'LIST' },
            ]
          : [{ type: ApiTagTypes.CITY, id: 'LIST' }],
    }),

    // Pickup Points
    getCompanyPickupPoints: builder.query<
      IPaginatedResponse<IPickupPoint>,
      IGetPickupPointsQuery | void
    >({
      query: (params) => ({
        url: '/pickup-points/company',
        params: params || {},
      }),
      providesTags: [ApiTagTypes.COMPANY],
    }),
    getCompanyPickupPointsForMap: builder.query<ICollectionResponse<IPickupPoint>, void>({
      query: () => '/pickup-points/company/map',
      providesTags: [ApiTagTypes.COMPANY],
    }),
    createPickupPoint: builder.mutation<IApiResponse<IPickupPoint>, ICreatePickupPointRequest>({
      query: (body) => ({
        url: '/pickup-points',
        method: 'POST',
        body,
      }),
      invalidatesTags: [ApiTagTypes.COMPANY],
    }),
    updatePickupPoint: builder.mutation<
      IApiResponse<IPickupPoint>,
      { id: number; body: Partial<ICreatePickupPointRequest> }
    >({
      query: ({ id, body }) => ({
        url: `/pickup-points/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [ApiTagTypes.COMPANY],
    }),
    deletePickupPoint: builder.mutation<void, number>({
      query: (id) => ({
        url: `/pickup-points/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [ApiTagTypes.COMPANY],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetCitiesQuery,
  useGetCompanyPickupPointsQuery,
  useGetCompanyPickupPointsForMapQuery,
  useCreatePickupPointMutation,
  useUpdatePickupPointMutation,
  useDeletePickupPointMutation,
} = locationsApi;
