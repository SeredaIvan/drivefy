import { api } from '../api';
import { ApiTagTypes } from '../tags.enum';

export const favoritesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getFavorites: builder.query<string[], void>({
      query: () => '/favorites',
      providesTags: [ApiTagTypes.FAVORITES],
    }),
    toggleFavoriteServer: builder.mutation<{ isFavorited: boolean }, string>({
      query: (carId) => ({
        url: '/favorites/toggle',
        method: 'POST',
        body: { carId },
      }),
      invalidatesTags: [ApiTagTypes.FAVORITES],
    }),
    syncFavorites: builder.mutation<string[], string[]>({
      query: (localCarIds) => ({
        url: '/favorites/sync',
        method: 'POST',
        body: { localCarIds },
      }),
      invalidatesTags: [ApiTagTypes.FAVORITES],
    }),
  }),
});

export const {
  useGetFavoritesQuery,
  useToggleFavoriteServerMutation,
  useSyncFavoritesMutation,
  useLazyGetFavoritesQuery,
} = favoritesApi;
