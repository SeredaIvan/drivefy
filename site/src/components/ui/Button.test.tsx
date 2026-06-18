import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('renders its children', () => {
    render(<Button>Натисни</Button>);
    expect(screen.getByRole('button', { name: 'Натисни' })).toBeInTheDocument();
  });

  it('shows a loading state and disables the button', () => {
    render(<Button isLoading>Зберегти</Button>);
    expect(screen.getByText('Завантаження...')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('is disabled when disabled prop is set', () => {
    render(<Button disabled>Зберегти</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('calls onClick when clicked', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Клік</Button>);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('does not call onClick when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        Клік
      </Button>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('renders as a link when the link prop is given', () => {
    render(<Button link="/cars/1">Орендувати</Button>);
    const link = screen.getByRole('link', { name: 'Орендувати' });
    expect(link).toHaveAttribute('href', '/cars/1');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('adds default background and text colors when none are provided', () => {
    render(<Button>X</Button>);
    expect(screen.getByRole('button').className).toMatch(/bg-brand-accent/);
    expect(screen.getByRole('button').className).toMatch(/text-white/);
  });

  it('omits default colors when a custom bg/text class is present', () => {
    render(<Button className="bg-red-500 text-black">X</Button>);
    const tokens = screen.getByRole('button').className.split(/\s+/);
    // the standalone default tokens must not be added (hover:bg-brand-accent-two is unrelated)
    expect(tokens).not.toContain('bg-brand-accent');
    expect(tokens).not.toContain('text-white');
    expect(tokens).toContain('bg-red-500');
    expect(tokens).toContain('text-black');
  });
});
