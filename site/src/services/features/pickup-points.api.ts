import { api } from '../api';
import { ApiTagTypes } from '../tags.enum';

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

export const pickupPointsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCompanyPickupPoints: builder.query<IPickupPoint[], void>({
      query: () => '/pickup-points/company',
      providesTags: [ApiTagTypes.COMPANY],
    }),
    createPickupPoint: builder.mutation<IPickupPoint, ICreatePickupPointRequest>({
      query: (body) => ({
        url: '/pickup-points',
        method: 'POST',
        body,
      }),
      invalidatesTags: [ApiTagTypes.COMPANY],
    }),
    updatePickupPoint: builder.mutation<IPickupPoint, { id: number; body: Partial<ICreatePickupPointRequest> }>({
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
  useCreatePickupPointMutation,
  useUpdatePickupPointMutation,
  useDeletePickupPointMutation,
} = pickupPointsApi;
