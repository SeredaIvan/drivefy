import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { StarDisplay } from './StarDisplay';

const FILLED = '#F59E0B';

const countFilled = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('svg')).filter((s) => s.getAttribute('fill') === FILLED)
    .length;

describe('StarDisplay', () => {
  it('always renders 5 stars', () => {
    const { container } = render(<StarDisplay rating={3} />);
    expect(container.querySelectorAll('svg')).toHaveLength(5);
  });

  it('fills exactly `rating` stars', () => {
    const { container } = render(<StarDisplay rating={3} />);
    expect(countFilled(container)).toBe(3);
  });

  it('rounds fractional ratings', () => {
    const { container } = render(<StarDisplay rating={3.6} />);
    expect(countFilled(container)).toBe(4);
  });

  it('fills nothing for rating 0', () => {
    const { container } = render(<StarDisplay rating={0} />);
    expect(countFilled(container)).toBe(0);
  });

  it('applies a custom size to each star', () => {
    const { container } = render(<StarDisplay rating={1} size={20} />);
    const star = container.querySelector('svg')!;
    expect(star).toHaveAttribute('width', '20');
    expect(star).toHaveAttribute('height', '20');
  });
});
