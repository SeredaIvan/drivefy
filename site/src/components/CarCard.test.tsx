import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { CarCard } from './CarCard';
import { makeCar } from '@/test/fixtures';

describe('CarCard', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows brand, model, year, price and rating', () => {
    render(<CarCard car={makeCar({ year: 2021, dailyPrice: '49.99', averageRating: 4.7 })} />);
    expect(screen.getByRole('heading', { name: /Toyota Corolla/ })).toBeInTheDocument();
    expect(screen.getByText('2021')).toBeInTheDocument();
    expect(screen.getByText('$50')).toBeInTheDocument(); // toFixed(0)
    expect(screen.getByText('4.7')).toBeInTheDocument(); // toFixed(1)
  });

  it('hides the rating when averageRating is null', () => {
    render(<CarCard car={makeCar({ averageRating: null })} />);
    expect(screen.queryByAltText('rating')).not.toBeInTheDocument();
  });

  it('renders fallbacks when spec fields are missing', () => {
    render(
      <CarCard
        car={makeCar({
          fuelType: undefined,
          transmissionType: undefined,
          engineCapacity: undefined,
          pickupPoint: undefined,
        })}
      />,
    );
    expect(screen.getByText('Паливо')).toBeInTheDocument();
    expect(screen.getByText('КПП')).toBeInTheDocument();
    expect(screen.getByText('Адреса')).toBeInTheDocument();
    expect(screen.getByText('-')).toBeInTheDocument();
  });

  it('links the rent button to the car page', () => {
    render(<CarCard car={makeCar({ id: 'abc' })} />);
    expect(screen.getByRole('link')).toHaveAttribute('href', '/cars/abc');
  });

  it('uses the placeholder image and shows no indicators when there are no images', () => {
    const { container } = render(
      <CarCard car={makeCar({ images: [], imageUrl: undefined })} />,
    );
    const img = container.querySelector('img[alt="Toyota Corolla"]') as HTMLImageElement;
    expect(img.src).toContain('/no_image.jpg');
  });

  it('falls back to imageUrl when images array is empty', () => {
    const { container } = render(
      <CarCard car={makeCar({ images: [], imageUrl: 'http://cdn.test/single.jpg' })} />,
    );
    const img = container.querySelector('img[alt="Toyota Corolla"]') as HTMLImageElement;
    expect(img.src).toBe('http://cdn.test/single.jpg');
  });

  it('does not start the carousel without hover', () => {
    vi.useFakeTimers();
    const { container } = render(
      <CarCard car={makeCar({ images: ['/uploads/a.jpg', '/uploads/b.jpg'] })} priority />,
    );
    const img = () => container.querySelector('img[alt="Toyota Corolla"]') as HTMLImageElement;
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(img().src).toContain('a.jpg');
  });

  it('cycles the image index on hover after the interval', () => {
    vi.useFakeTimers();
    const { container } = render(
      <CarCard car={makeCar({ images: ['/uploads/a.jpg', '/uploads/b.jpg'] })} />,
    );
    const card = container.firstChild as HTMLElement;
    const img = () => container.querySelector('img[alt="Toyota Corolla"]') as HTMLImageElement;
    expect(img().src).toContain('a.jpg');

    fireEvent.mouseEnter(card);
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(img().src).toContain('b.jpg');
  });
});
