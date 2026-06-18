import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Dropdown } from './Dropdown';
import { navState } from '../../../vitest.setup';

const options = [
  { label: 'Авто', href: '/cars' },
  { label: 'Пункти', href: '/pickup' },
];

describe('Dropdown', () => {
  it('renders the label and all option links', () => {
    render(<Dropdown label="Меню" options={options} />);
    expect(screen.getByText('Меню')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Авто' })).toHaveAttribute('href', '/cars');
    expect(screen.getByRole('link', { name: 'Пункти' })).toHaveAttribute('href', '/pickup');
  });

  it('highlights the active option when pathname matches', () => {
    navState.pathname = '/pickup';
    render(<Dropdown label="Меню" options={options} />);
    const tokens = screen.getByRole('link', { name: 'Пункти' }).className.split(/\s+/);
    expect(tokens).toContain('text-brand-accent');
  });

  it('marks the trigger active when any option matches', () => {
    navState.pathname = '/cars';
    render(<Dropdown label="Меню" options={options} />);
    const tokens = screen.getByText('Меню').closest('button')!.className.split(/\s+/);
    expect(tokens).toContain('text-brand-accent');
  });

  it('leaves the trigger inactive when no option matches', () => {
    navState.pathname = '/other';
    render(<Dropdown label="Меню" options={options} />);
    const tokens = screen.getByText('Меню').closest('button')!.className.split(/\s+/);
    // only the hover variant is present, never the standalone active token
    expect(tokens).not.toContain('text-brand-accent');
    expect(tokens).toContain('hover:text-brand-accent');
  });
});
