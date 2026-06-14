import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { IReview } from '@common';

export type StatsPeriod = 'day' | 'month' | 'quarter' | 'year';

export interface IOverviewStats {
  cars: {
    total: number;
    available: number;
    rented: number;
    maintenance: number;
    insuranceExpired: number;
  };
  activeRentals: number;
  /** Gross paid rental income. */
  turnover: number;
  /** Total logged expenses. */
  expenses: number;
  /** turnover - expenses. */
  profit: number;
  satisfactionPercentage: number;
  totalReviews: number;
}

export interface IChartPoint {
  date: string;
  value: number;
}

export interface IRecentReview extends IReview {
  car?: { id: string; carBrand?: { name: string }; carModel?: { name: string } };
}

export const statisticsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getOverview: builder.query<IOverviewStats, void>({
      query: () => '/statistics/overview',
      transformResponse: (res: { data: IOverviewStats }) => res.data,
      providesTags: [ApiTagTypes.STATISTICS],
    }),
    getRentalsChart: builder.query<IChartPoint[], StatsPeriod>({
      query: (period) => ({ url: '/statistics/charts/rentals', params: { period } }),
      transformResponse: (res: { items: IChartPoint[] } | IChartPoint[]) =>
        Array.isArray(res) ? res : (res.items ?? []),
      providesTags: [ApiTagTypes.STATISTICS],
    }),
    getRevenueChart: builder.query<IChartPoint[], StatsPeriod>({
      query: (period) => ({ url: '/statistics/charts/revenue', params: { period } }),
      transformResponse: (res: { items: IChartPoint[] } | IChartPoint[]) =>
        Array.isArray(res) ? res : (res.items ?? []),
      providesTags: [ApiTagTypes.STATISTICS],
    }),
    getExpensesChart: builder.query<IChartPoint[], StatsPeriod>({
      query: (period) => ({ url: '/statistics/charts/expenses', params: { period } }),
      transformResponse: (res: { items: IChartPoint[] } | IChartPoint[]) =>
        Array.isArray(res) ? res : (res.items ?? []),
      providesTags: [ApiTagTypes.STATISTICS, ApiTagTypes.EXPENSE],
    }),
    getRecentReviews: builder.query<IRecentReview[], void>({
      query: () => '/statistics/reviews',
      transformResponse: (res: { items: IRecentReview[] } | IRecentReview[]) =>
        Array.isArray(res) ? res : (res.items ?? []),
      providesTags: [ApiTagTypes.STATISTICS, ApiTagTypes.REVIEW],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetOverviewQuery,
  useGetRentalsChartQuery,
  useGetRevenueChartQuery,
  useGetExpensesChartQuery,
  useGetRecentReviewsQuery,
} = statisticsApi;
