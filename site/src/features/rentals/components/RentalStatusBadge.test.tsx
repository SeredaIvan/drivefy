import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RentalStatusBadge } from './RentalStatusBadge';

describe('RentalStatusBadge', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ['upcoming', 'Майбутнє', 'bg-blue-50'],
    ['active', 'Активне', 'bg-green-50'],
    ['completed', 'Завершено', 'bg-gray-100'],
    ['cancelled', 'Скасовано', 'bg-red-50'],
    ['pending', 'Очікує', 'bg-amber-50'],
    ['awaiting_pickup', 'Очікує видачі', 'bg-yellow-50'],
  ])('renders %s status as "%s"', (status, label, cls) => {
    render(<RentalStatusBadge status={status} />);
    const badge = screen.getByText(label);
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass(cls);
  });

  it('shows an active rental that starts in the future as "upcoming"', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-18T12:00:00Z'));
    render(<RentalStatusBadge status="active" startDate="2026-06-25T00:00:00Z" />);
    expect(screen.getByText('Майбутнє')).toBeInTheDocument();
  });

  it('keeps an active rental that already started as "active"', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-06-18T12:00:00Z'));
    render(<RentalStatusBadge status="active" startDate="2026-06-10T00:00:00Z" />);
    expect(screen.getByText('Активне')).toBeInTheDocument();
  });

  it('falls back to raw status with a neutral style for unknown values', () => {
    render(<RentalStatusBadge status="weird_status" />);
    const badge = screen.getByText('weird_status');
    expect(badge).toHaveClass('bg-gray-100');
  });
});
