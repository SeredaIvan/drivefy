import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactButton } from './ContactButton';

describe('ContactButton', () => {
  beforeEach(() => {
    window.location.href = 'http://localhost/';
  });

  it('dials the phone number on click (phone type)', async () => {
    render(<ContactButton type="phone" value="+380501112233" />);
    await userEvent.click(screen.getByRole('button'));
    expect(window.location.href).toBe('tel:+380501112233');
  });

  it('opens an email draft on click (email type)', async () => {
    render(<ContactButton type="email" value="hi@drivefy.test" />);
    await userEvent.click(screen.getByRole('button'));
    expect(window.location.href).toBe('mailto:hi@drivefy.test');
  });

  it('stops click propagation to parent handlers', async () => {
    const parentClick = vi.fn();
    render(
      <div onClick={parentClick}>
        <ContactButton type="phone" value="+380501112233" />
      </div>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(parentClick).not.toHaveBeenCalled();
  });

  it('renders the value in card variant with an optional label', () => {
    render(<ContactButton type="phone" value="+380501112233" label="Зателефонувати" />);
    expect(screen.getByText('+380501112233')).toBeInTheDocument();
    expect(screen.getByText('Зателефонувати')).toBeInTheDocument();
  });

  it('renders the icon variant with the value as a title', () => {
    render(<ContactButton type="email" value="hi@drivefy.test" variant="icon" />);
    expect(screen.getByRole('button')).toHaveAttribute('title', 'hi@drivefy.test');
  });

  it('renders the value text in link variant', () => {
    render(<ContactButton type="phone" value="+380501112233" variant="link" />);
    expect(screen.getByText('+380501112233')).toBeInTheDocument();
  });

  it('applies phone styling in icon variant', () => {
    render(<ContactButton type="phone" value="+380501112233" variant="icon" />);
    expect(screen.getByRole('button').className).toMatch(/bg-brand-accent/);
  });

  it('applies email styling in link variant', () => {
    render(<ContactButton type="email" value="hi@drivefy.test" variant="link" />);
    expect(screen.getByRole('button').className).toMatch(/text-brand-navy/);
  });
});
