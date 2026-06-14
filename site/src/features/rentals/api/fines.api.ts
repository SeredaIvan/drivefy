import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { IFine, IFineHistory, IRental } from '@common';

export interface IFineWithRental extends IFine {
  rental?: IRental;
}

export interface ICreateFineRequest {
  rentalId: number;
  description: string;
  amount: string;
}

export interface IUpdateFineRequest {
  description?: string;
  amount?: string;
}

export const finesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getFinesByRental: builder.query<IFine[], number>({
      query: (rentalId) => ({ url: '/fines', params: { rentalId } }),
      transformResponse: (res: { items: IFine[] } | IFine[]) =>
        Array.isArray(res) ? res : (res.items ?? []),
      providesTags: [ApiTagTypes.FINE],
    }),
    getCompanyFines: builder.query<IFineWithRental[], void>({
      query: () => '/fines/company',
      transformResponse: (res: { items: IFineWithRental[] } | IFineWithRental[]) =>
        Array.isArray(res) ? res : (res.items ?? []),
      providesTags: [ApiTagTypes.FINE],
    }),
    getFineHistory: builder.query<IFineHistory[], number>({
      query: (fineId) => `/fines/${fineId}/history`,
      transformResponse: (res: { items: IFineHistory[] } | IFineHistory[]) =>
        Array.isArray(res) ? res : (res.items ?? []),
      providesTags: (result, error, fineId) => [
        { type: ApiTagTypes.FINE, id: `history-${fineId}` },
      ],
    }),
    createFine: builder.mutation<IFine, ICreateFineRequest>({
      query: (body) => ({ url: '/fines', method: 'POST', body }),
      invalidatesTags: [ApiTagTypes.FINE, ApiTagTypes.RENTAL],
    }),
    updateFine: builder.mutation<IFine, { id: number; body: IUpdateFineRequest }>({
      query: ({ id, body }) => ({ url: `/fines/${id}`, method: 'PATCH', body }),
      invalidatesTags: [ApiTagTypes.FINE, ApiTagTypes.RENTAL],
    }),
    deleteFine: builder.mutation<void, number>({
      query: (id) => ({ url: `/fines/${id}`, method: 'DELETE' }),
      invalidatesTags: [ApiTagTypes.FINE, ApiTagTypes.RENTAL],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetFinesByRentalQuery,
  useLazyGetFinesByRentalQuery,
  useGetCompanyFinesQuery,
  useGetFineHistoryQuery,
  useCreateFineMutation,
  useUpdateFineMutation,
  useDeleteFineMutation,
} = finesApi;
