import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { H1 } from './H1';

describe('H1', () => {
  it('applies the default responsive size when no size class is given', () => {
    render(<H1>Заголовок</H1>);
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.className).toMatch(/text-4xl/);
    expect(h1.className).toMatch(/md:text-6xl/);
  });

  it('omits the default size when a custom size class is present', () => {
    render(<H1 className="text-2xl">Заголовок</H1>);
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.className).not.toMatch(/text-4xl/);
    expect(h1.className).toMatch(/text-2xl/);
  });

  it('uses white color when white is set', () => {
    render(<H1 white>Заголовок</H1>);
    expect(screen.getByRole('heading', { level: 1 }).className).toMatch(/text-white/);
  });

  it('uses the dark navy color by default', () => {
    render(<H1>Заголовок</H1>);
    expect(screen.getByRole('heading', { level: 1 }).className).toMatch(/text-brand-navy-dark/);
  });
});
