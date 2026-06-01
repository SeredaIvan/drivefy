import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { HYDRATE } from 'next-redux-wrapper';
import { ApiTagTypes } from './tags.enum';

const baseQuery = fetchBaseQuery({ 
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  credentials: 'include',
});

export const api = createApi({
  reducerPath: 'api',
  baseQuery: async (args, api, extraOptions) => {
    const result = await baseQuery(args, api, extraOptions);
    
    if (result.data) {
      // We keep the response as is from the backend to respect the unified structure
      // { data: T } for single objects, { items: T[], total: number } for collections
    }
    
    return result;
  },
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
