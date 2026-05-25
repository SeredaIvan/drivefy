import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { HYDRATE } from 'next-redux-wrapper';
import { ApiTagTypes } from './tags.enum';

export const api = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({ 
    baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
    credentials: 'include',
  }),
  extractRehydrationInfo(action, { reducerPath }) {
    if (action.type === HYDRATE) {
      return (action.payload as Record<string, unknown>)[reducerPath];
    }
  },
  tagTypes: Object.values(ApiTagTypes),
  endpoints: () => ({}),
  keepUnusedDataFor: 300,
});

export const { util: apiUtil } = api;
