import { api } from '../api';
import { ApiTagTypes } from '../tags.enum';
import { IPaginatedResponse, ICollectionResponse, IApiResponse } from '@/common/types/api';

export interface IPickupPoint {
  id: number;
  name: string;
  address: string;
  phone: string;
  isSalon: boolean;
  companyId: number;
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

export const pickupPointsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyPickupPoints: builder.query<IPaginatedResponse<IPickupPoint>, IGetPickupPointsQuery | void>({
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
    getPickupPointById: builder.query<IApiResponse<IPickupPoint>, number>({
      query: (id) => `/pickup-points/${id}`,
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
    updatePickupPoint: builder.mutation<IApiResponse<IPickupPoint>, { id: number; body: Partial<ICreatePickupPointRequest> }>({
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
});

export const {
  useGetCompanyPickupPointsQuery,
  useGetCompanyPickupPointsForMapQuery,
  useGetPickupPointByIdQuery,
  useCreatePickupPointMutation,
  useUpdatePickupPointMutation,
  useDeletePickupPointMutation,
} = pickupPointsApi;
