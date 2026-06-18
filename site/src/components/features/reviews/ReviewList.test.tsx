import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ReviewList } from './ReviewList';
import { makeReview } from '@/test/fixtures';

describe('ReviewList', () => {
  it('shows the car empty-state text when there are no reviews', () => {
    render(<ReviewList reviews={[]} type="car" />);
    expect(
      screen.getByText('Наразі немає відгуків про цей автомобіль. Будьте першим!'),
    ).toBeInTheDocument();
  });

  it('shows the company empty-state text for type=company', () => {
    render(<ReviewList reviews={[]} type="company" />);
    expect(screen.getByText('Наразі немає відгуків про цю компанію.')).toBeInTheDocument();
  });

  it('renders one card per review', () => {
    const reviews = [
      makeReview({ id: 1, comment: 'Перший' }),
      makeReview({ id: 2, comment: 'Другий' }),
    ];
    render(<ReviewList reviews={reviews} />);
    expect(screen.getByText('Перший')).toBeInTheDocument();
    expect(screen.getByText('Другий')).toBeInTheDocument();
  });

  it('computes and displays the average rating', () => {
    const reviews = [makeReview({ id: 1, rating: 5 }), makeReview({ id: 2, rating: 4 })];
    render(<ReviewList reviews={reviews} />);
    expect(screen.getByText('4.5')).toBeInTheDocument();
    expect(screen.getByText('2 відгуків')).toBeInTheDocument();
  });

  it('shows the "show more" button only when there are more than 3 reviews', () => {
    const few = [1, 2, 3].map((id) => makeReview({ id }));
    const { rerender } = render(<ReviewList reviews={few} />);
    expect(screen.queryByText('Показати більше відгуків')).not.toBeInTheDocument();

    const many = [1, 2, 3, 4].map((id) => makeReview({ id }));
    rerender(<ReviewList reviews={many} />);
    expect(screen.getByText('Показати більше відгуків')).toBeInTheDocument();
  });
});
