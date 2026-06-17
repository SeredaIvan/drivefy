import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { IRental, RentalStatus } from '@common';
import { IPaginatedResponse, IApiResponse, ISearchQuery } from '@common';

export interface ICreateRentalRequest {
  clientId: number;
  carId: string;
  employeeId?: number;
  start_date: string;
  end_date: string;
  total_amount: string;
  status: RentalStatus | string;
  isPaid?: boolean;
}

export interface IRentalQuery extends ISearchQuery {
  clientId?: number;
  carId?: string;
  status?: string;
}

export interface IReserveRentalRequest {
  carId: string;
  start_date: string;
  end_date: string;
}

export const rentalsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getRentals: builder.query<IPaginatedResponse<IRental>, IRentalQuery | void>({
      query: (params) => ({
        url: '/rentals',
        params: params || {},
      }),
      providesTags: [ApiTagTypes.RENTAL],
    }),
    getMyRentals: builder.query<IPaginatedResponse<IRental>, IRentalQuery | void>({
      query: (params) => ({
        url: '/rentals/my',
        params: params || {},
      }),
      providesTags: [ApiTagTypes.RENTAL],
    }),
    getCompanyRentals: builder.query<IPaginatedResponse<IRental>, IRentalQuery | void>({
      query: (params) => ({
        url: '/rentals/company',
        params: params || {},
      }),
      providesTags: [ApiTagTypes.RENTAL],
    }),
    getRentalById: builder.query<IApiResponse<IRental>, number>({
      query: (id) => `/rentals/${id}`,
      providesTags: (result, error, id) => [{ type: ApiTagTypes.RENTAL, id }],
    }),
    createRental: builder.mutation<IApiResponse<IRental>, ICreateRentalRequest>({
      query: (body) => ({
        url: '/rentals',
        method: 'POST',
        body,
      }),
      invalidatesTags: [ApiTagTypes.RENTAL, ApiTagTypes.CAR],
    }),
    updateRental: builder.mutation<
      IApiResponse<IRental>,
      { id: number; body: Partial<ICreateRentalRequest> }
    >({
      query: ({ id, body }) => ({
        url: `/rentals/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: ApiTagTypes.RENTAL, id },
        { type: ApiTagTypes.RENTAL, id: 'LIST' },
      ],
    }),
    cancelRental: builder.mutation<IApiResponse<IRental>, number>({
      query: (id) => ({
        url: `/rentals/${id}/cancel`,
        method: 'PATCH',
      }),
      invalidatesTags: [ApiTagTypes.RENTAL, ApiTagTypes.CAR],
    }),
    reserveRental: builder.mutation<IApiResponse<IRental>, IReserveRentalRequest>({
      query: (body) => ({
        url: '/rentals/reserve',
        method: 'POST',
        body,
      }),
      invalidatesTags: [ApiTagTypes.RENTAL],
    }),
    confirmRental: builder.mutation<IApiResponse<IRental>, number>({
      query: (id) => ({
        url: `/rentals/${id}/confirm`,
        method: 'PATCH',
      }),
      invalidatesTags: [ApiTagTypes.RENTAL],
    }),
    rejectRental: builder.mutation<IApiResponse<IRental>, number>({
      query: (id) => ({
        url: `/rentals/${id}/reject`,
        method: 'PATCH',
      }),
      invalidatesTags: [ApiTagTypes.RENTAL, ApiTagTypes.CAR],
    }),
    issueRental: builder.mutation<IApiResponse<IRental>, number>({
      query: (id) => ({
        url: `/rentals/${id}/issue`,
        method: 'PATCH',
      }),
      invalidatesTags: [ApiTagTypes.RENTAL, ApiTagTypes.CAR],
    }),
    returnRental: builder.mutation<IApiResponse<IRental>, number>({
      query: (id) => ({
        url: `/rentals/${id}/return`,
        method: 'PATCH',
      }),
      invalidatesTags: [ApiTagTypes.RENTAL, ApiTagTypes.CAR],
    }),
    completeRental: builder.mutation<IApiResponse<IRental>, number>({
      query: (id) => ({
        url: `/rentals/${id}/complete`,
        method: 'PATCH',
      }),
      invalidatesTags: [ApiTagTypes.RENTAL, ApiTagTypes.CAR],
    }),
    deleteRental: builder.mutation<void, number>({
      query: (id) => ({
        url: `/rentals/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [ApiTagTypes.RENTAL],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetRentalsQuery,
  useGetMyRentalsQuery,
  useGetCompanyRentalsQuery,
  useGetRentalByIdQuery,
  useLazyGetRentalByIdQuery,
  useCreateRentalMutation,
  useUpdateRentalMutation,
  useCancelRentalMutation,
  useReserveRentalMutation,
  useConfirmRentalMutation,
  useRejectRentalMutation,
  useIssueRentalMutation,
  useReturnRentalMutation,
  useCompleteRentalMutation,
  useDeleteRentalMutation,
} = rentalsApi;
