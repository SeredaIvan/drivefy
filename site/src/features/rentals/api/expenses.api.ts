import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { IExpense, ExpenseCategory } from '@common';

export interface ICreateExpenseRequest {
  carId: string;
  rentalId?: number;
  category: ExpenseCategory;
  description?: string;
  amount: string;
  date?: string;
}

export interface IUpdateExpenseRequest {
  category?: ExpenseCategory;
  description?: string;
  amount?: string;
}

const unwrapItems = (res: { items: IExpense[] } | IExpense[]) =>
  Array.isArray(res) ? res : (res.items ?? []);

export const expensesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getExpensesByRental: builder.query<IExpense[], number>({
      query: (rentalId) => ({ url: '/expenses', params: { rentalId } }),
      transformResponse: unwrapItems,
      providesTags: [ApiTagTypes.EXPENSE],
    }),
    getExpensesByCar: builder.query<IExpense[], string>({
      query: (carId) => ({ url: '/expenses', params: { carId } }),
      transformResponse: unwrapItems,
      providesTags: [ApiTagTypes.EXPENSE],
    }),
    getCompanyExpenses: builder.query<IExpense[], void>({
      query: () => '/expenses/company',
      transformResponse: unwrapItems,
      providesTags: [ApiTagTypes.EXPENSE],
    }),
    createExpense: builder.mutation<IExpense, ICreateExpenseRequest>({
      query: (body) => ({ url: '/expenses', method: 'POST', body }),
      invalidatesTags: [ApiTagTypes.EXPENSE, ApiTagTypes.STATISTICS],
    }),
    updateExpense: builder.mutation<IExpense, { id: number; body: IUpdateExpenseRequest }>({
      query: ({ id, body }) => ({ url: `/expenses/${id}`, method: 'PATCH', body }),
      invalidatesTags: [ApiTagTypes.EXPENSE, ApiTagTypes.STATISTICS],
    }),
    deleteExpense: builder.mutation<void, number>({
      query: (id) => ({ url: `/expenses/${id}`, method: 'DELETE' }),
      invalidatesTags: [ApiTagTypes.EXPENSE, ApiTagTypes.STATISTICS],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetExpensesByRentalQuery,
  useGetExpensesByCarQuery,
  useGetCompanyExpensesQuery,
  useCreateExpenseMutation,
  useUpdateExpenseMutation,
  useDeleteExpenseMutation,
} = expensesApi;
