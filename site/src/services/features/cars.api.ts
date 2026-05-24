import { api } from '../api';
import { ApiTagTypes } from '../tags.enum';
import { ICar } from '@common/types';

export const carsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPopularCarsByCity: builder.query<ICar[], number>({
      query: (cityId) => `/cars/popular/city/${cityId}`,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: ApiTagTypes.CAR as const, id })),
              { type: ApiTagTypes.CAR, id: 'CITY_POPULAR' },
            ]
          : [{ type: ApiTagTypes.CAR, id: 'CITY_POPULAR' }],
    }),
  }),
  overrideExisting: false,
});

export const { useGetPopularCarsByCityQuery } = carsApi;
