import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { IApiResponse, ICollectionResponse, IPriceBreakdown, IPayment, ISavedCard } from '@common';

export interface IPricePreviewQuery {
  carId: string;
  days: number;
}

export interface ICreateIntentRequest {
  carId: string;
  startDate: string;
  endDate: string;
  pickupPointId?: number;
  /** Pay for an existing confirmed reservation (manual-confirmation flow). */
  rentalId?: number;
}

export interface ICreateIntentResult {
  clientSecret: string;
  paymentId: number;
  subtotal: number;
  commission: number;
  total: number;
  currency: string;
}

export const paymentsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPricePreview: builder.query<IApiResponse<IPriceBreakdown>, IPricePreviewQuery>({
      query: ({ carId, days }) => ({
        url: `/cars/${carId}/price-preview`,
        params: { days },
      }),
    }),

    createPaymentIntent: builder.mutation<IApiResponse<ICreateIntentResult>, ICreateIntentRequest>({
      query: (body) => ({
        url: '/payments/create-intent',
        method: 'POST',
        body,
      }),
    }),

    // Used by the success page to poll until the webhook has created the rental.
    getPaymentByIntent: builder.query<IApiResponse<IPayment>, string>({
      query: (intentId) => `/payments/by-intent/${intentId}`,
      providesTags: [ApiTagTypes.PAYMENT],
    }),

    getMyPayments: builder.query<ICollectionResponse<IPayment>, void>({
      query: () => '/payments/my',
      providesTags: [ApiTagTypes.PAYMENT],
    }),

    getPaymentMethods: builder.query<ICollectionResponse<ISavedCard>, void>({
      query: () => '/payments/methods',
      providesTags: [ApiTagTypes.PAYMENT_METHOD],
    }),

    deletePaymentMethod: builder.mutation<IApiResponse<{ success: true }>, string>({
      query: (pmId) => ({
        url: `/payments/methods/${pmId}`,
        method: 'DELETE',
      }),
      invalidatesTags: [ApiTagTypes.PAYMENT_METHOD],
    }),

    setDefaultPaymentMethod: builder.mutation<IApiResponse<{ success: true }>, string>({
      query: (pmId) => ({
        url: `/payments/methods/${pmId}/default`,
        method: 'POST',
      }),
      invalidatesTags: [ApiTagTypes.PAYMENT_METHOD],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetPricePreviewQuery,
  useLazyGetPricePreviewQuery,
  useCreatePaymentIntentMutation,
  useGetPaymentByIntentQuery,
  useGetMyPaymentsQuery,
  useGetPaymentMethodsQuery,
  useDeletePaymentMethodMutation,
  useSetDefaultPaymentMethodMutation,
} = paymentsApi;
