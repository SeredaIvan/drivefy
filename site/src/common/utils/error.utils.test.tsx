import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { formatApiError } from '@common';

describe('formatApiError', () => {
  it('returns the fallback when there is no message', () => {
    expect(formatApiError(undefined)).toBe('Відбулася помилка');
    expect(formatApiError({}, 'custom')).toBe('custom');
    expect(formatApiError({ data: {} }, 'custom')).toBe('custom');
  });

  it('returns a plain string message as-is', () => {
    expect(formatApiError({ data: { message: 'Невірний пароль' } })).toBe('Невірний пароль');
  });

  it('renders an array of messages as a list of divs', () => {
    const node = formatApiError({ data: { message: ['Помилка 1', 'Помилка 2'] } });
    render(<div data-testid="wrap">{node}</div>);
    expect(screen.getByText('Помилка 1')).toBeInTheDocument();
    expect(screen.getByText('Помилка 2')).toBeInTheDocument();
  });
});
