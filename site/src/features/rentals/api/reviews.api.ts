import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { IApiResponse, IReview } from '@common';

export type { IReview };

export interface ICreateReviewRequest {
  carId: string;
  rentalId?: number;
  rating: number;
  comment?: string;
}

export const reviewsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    createReview: builder.mutation<IApiResponse<IReview>, ICreateReviewRequest>({
      query: (body) => ({
        url: '/reviews',
        method: 'POST',
        body,
      }),
      invalidatesTags: [ApiTagTypes.REVIEW, ApiTagTypes.RENTAL],
    }),
    updateReview: builder.mutation<
      IApiResponse<IReview>,
      { id: number; body: Partial<ICreateReviewRequest> }
    >({
      query: ({ id, body }) => ({
        url: `/reviews/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [ApiTagTypes.REVIEW, ApiTagTypes.RENTAL],
    }),
    deleteReview: builder.mutation<void, number>({
      query: (id) => ({
        url: `/reviews/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [ApiTagTypes.REVIEW, ApiTagTypes.RENTAL],
    }),
  }),
  overrideExisting: false,
});

export const { useCreateReviewMutation, useUpdateReviewMutation, useDeleteReviewMutation } =
  reviewsApi;
