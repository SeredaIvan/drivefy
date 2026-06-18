import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { PriceRangeInput } from './PriceRangeInput';

describe('PriceRangeInput', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('renders initial prop values in the inputs', () => {
    render(<PriceRangeInput minPrice={10} maxPrice={50} onChange={vi.fn()} />);
    expect(screen.getByPlaceholderText('Від')).toHaveValue(10);
    expect(screen.getByPlaceholderText('До')).toHaveValue(50);
  });

  it('emits min price only after the debounce window', () => {
    const onChange = vi.fn();
    render(<PriceRangeInput onChange={onChange} />);
    fireEvent.change(screen.getByPlaceholderText('Від'), { target: { value: '25' } });
    expect(onChange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(500));
    expect(onChange).toHaveBeenCalledWith('minPrice', 25);
  });

  it('emits undefined when a field is cleared', () => {
    const onChange = vi.fn();
    render(<PriceRangeInput minPrice={25} onChange={onChange} />);
    fireEvent.change(screen.getByPlaceholderText('Від'), { target: { value: '' } });
    act(() => vi.advanceTimersByTime(500));
    expect(onChange).toHaveBeenCalledWith('minPrice', undefined);
  });

  it('does not emit when the value matches the current prop', () => {
    const onChange = vi.fn();
    render(<PriceRangeInput minPrice={25} maxPrice={80} onChange={onChange} />);
    act(() => vi.advanceTimersByTime(500));
    expect(onChange).not.toHaveBeenCalled();
  });

  it('syncs local state when props change externally', () => {
    const { rerender } = render(<PriceRangeInput minPrice={10} onChange={vi.fn()} />);
    rerender(<PriceRangeInput minPrice={99} onChange={vi.fn()} />);
    expect(screen.getByPlaceholderText('Від')).toHaveValue(99);
  });
});
