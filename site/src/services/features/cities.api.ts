import { api } from '../api';
import { ApiTagTypes } from '../tags.enum';
import { ICity } from '@common/types';

export const citiesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getCities: builder.query<ICity[], void>({
      query: () => '/cities',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: ApiTagTypes.CITY as const, id })),
              { type: ApiTagTypes.CITY, id: 'LIST' },
            ]
          : [{ type: ApiTagTypes.CITY, id: 'LIST' }],
    }),
    getCityById: builder.query<ICity, number>({
      query: (id) => `/cities/${id}`,
      providesTags: (result, error, id) => [{ type: ApiTagTypes.CITY, id }],
    }),
    getPopularCities: builder.query<ICity[], number | void>({
      query: (limit = 5) => `/cities/popular?limit=${limit}`,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: ApiTagTypes.CITY as const, id })),
              { type: ApiTagTypes.CITY, id: 'POPULAR' },
            ]
          : [{ type: ApiTagTypes.CITY, id: 'POPULAR' }],
    }),
  }),
  overrideExisting: false,
});

export const { useGetCitiesQuery, useGetCityByIdQuery, useGetPopularCitiesQuery } = citiesApi;
