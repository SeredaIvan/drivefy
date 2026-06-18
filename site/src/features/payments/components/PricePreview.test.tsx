import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

type QueryResult = {
  data?: { data: { subtotal: number; commission: number; total: number } };
  isFetching: boolean;
  isError: boolean;
};

const queryResult: { value: QueryResult } = {
  value: { data: undefined, isFetching: false, isError: false },
};

vi.mock('../api/payments.api', () => ({
  useGetPricePreviewQuery: () => queryResult.value,
}));

import { PricePreview } from './PricePreview';

const breakdown = (subtotal: number, commission: number, total: number) => ({
  data: { subtotal, commission, total },
});

describe('PricePreview', () => {
  beforeEach(() => {
    queryResult.value = { data: undefined, isFetching: false, isError: false };
  });

  it('prompts to pick dates when days is zero or less', () => {
    render(<PricePreview carId="car-1" days={0} />);
    expect(screen.getByText('Оберіть дати, щоб побачити вартість')).toBeInTheDocument();
  });

  it('shows placeholders while fetching', () => {
    queryResult.value = { data: undefined, isFetching: true, isError: false };
    render(<PricePreview carId="car-1" days={3} />);
    expect(screen.getAllByText('…').length).toBeGreaterThanOrEqual(3);
  });

  it('renders the price breakdown on success', () => {
    queryResult.value = { data: breakdown(150, 15, 165), isFetching: false, isError: false };
    render(<PricePreview carId="car-1" days={3} />);
    expect(screen.getByText('$150.00')).toBeInTheDocument();
    expect(screen.getByText('$15.00')).toBeInTheDocument();
    expect(screen.getByText('$165.00')).toBeInTheDocument();
  });

  it('shows a dash for the total on error', () => {
    queryResult.value = { data: undefined, isFetching: false, isError: true };
    render(<PricePreview carId="car-1" days={3} />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('uses singular "день" for one day and plural "дні" otherwise', () => {
    queryResult.value = { data: breakdown(50, 5, 55), isFetching: false, isError: false };
    const { rerender } = render(<PricePreview carId="car-1" days={1} />);
    expect(screen.getByText(/Оренда за 1 день/)).toBeInTheDocument();
    rerender(<PricePreview carId="car-1" days={3} />);
    expect(screen.getByText(/Оренда за 3 дні/)).toBeInTheDocument();
  });
});
