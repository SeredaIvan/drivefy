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
      const data = result.data as any;
      // If it's a single object wrapped in 'data', unwrap it
      // But don't unwrap if it's a paginated response (which has total/items)
      if (data && typeof data === 'object' && 'data' in data && !('total' in data) && Object.keys(data).length === 1) {
        result.data = data.data;
      }
      
      // If it's a non-paginated list that was converted to { items, total } 
      // but the frontend expects an array, we might have an issue.
      // However, most non-paginated lists in this project seem to be handled by fetchWithAuth or 
      // specific RTK query endpoints.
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
