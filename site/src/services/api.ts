import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { HYDRATE } from 'next-redux-wrapper';
import { ApiTagTypes } from './tags.enum';

const baseQuery = fetchBaseQuery({ 
  baseUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api',
  credentials: 'include',
  paramsSerializer: (params) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach(v => {
          if (v !== undefined && v !== null && v !== '') {
            searchParams.append(key, v.toString());
          }
        });
      } else if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, value.toString());
      }
    });
    return searchParams.toString();
  },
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
  extractRehydrationInfo(action, { reducerPath }): any {
    if (action.type === HYDRATE) {
      return (action.payload as any)[reducerPath];
    }
  },
  tagTypes: Object.values(ApiTagTypes),
  endpoints: () => ({}),
  keepUnusedDataFor: 300,
});

export const { util: apiUtil } = api;
