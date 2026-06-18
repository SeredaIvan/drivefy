import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ReviewCard } from './ReviewCard';
import { makeReview } from '@/test/fixtures';

describe('ReviewCard', () => {
  it('shows the author name and surname', () => {
    render(<ReviewCard review={makeReview({ author: { name: 'Олег', surname: 'Коваль' } })} />);
    expect(screen.getByText(/Олег/)).toBeInTheDocument();
    expect(screen.getByText(/Коваль/)).toBeInTheDocument();
  });

  it('shows the author initial in the avatar', () => {
    render(<ReviewCard review={makeReview({ author: { name: 'Олег', surname: 'Коваль' } })} />);
    expect(screen.getByText('О')).toBeInTheDocument();
  });

  it('falls back to "U" when there is no author', () => {
    render(<ReviewCard review={makeReview({ author: undefined })} />);
    expect(screen.getByText('U')).toBeInTheDocument();
  });

  it('renders the comment when present', () => {
    render(<ReviewCard review={makeReview({ comment: 'Дуже сподобалось' })} />);
    expect(screen.getByText('Дуже сподобалось')).toBeInTheDocument();
  });

  it('renders no comment paragraph when comment is empty', () => {
    const { container } = render(<ReviewCard review={makeReview({ comment: '' })} />);
    expect(container.querySelector('p')).toBeNull();
  });

  it('formats the date as DD.MM.YYYY', () => {
    render(<ReviewCard review={makeReview({ date: '2026-01-15T10:00:00.000Z' })} />);
    expect(screen.getByText('15.01.2026')).toBeInTheDocument();
  });

  it('renders 5 rating stars', () => {
    const { container } = render(<ReviewCard review={makeReview({ rating: 4 })} />);
    expect(container.querySelectorAll('svg')).toHaveLength(5);
  });
});
