import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CategorySelector } from './CategorySelector';
import { RentCarCategory } from '@common';
import { routerPushMock } from '../../../../vitest.setup';

describe('CategorySelector', () => {
  it('renders the "all" option and every category (desktop)', () => {
    render(<CategorySelector />);
    expect(screen.getByRole('button', { name: 'Всі авто' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Економ' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Бізнес' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Преміум' })).toBeInTheDocument();
  });

  it('navigates to the city route when "all" is picked with a cityParam', () => {
    render(<CategorySelector cityParam="kyiv" />);
    fireEvent.click(screen.getByRole('button', { name: 'Всі авто' }));
    expect(routerPushMock).toHaveBeenCalledWith('/rent/kyiv');
  });

  it('clears filters when "all" is picked without a cityParam', () => {
    const onFilterChange = vi.fn();
    render(<CategorySelector onFilterChange={onFilterChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Всі авто' }));
    expect(onFilterChange).toHaveBeenCalledWith(undefined, undefined);
  });

  it('navigates to the category route when a category is picked with a cityParam', () => {
    render(<CategorySelector cityParam="kyiv" />);
    fireEvent.click(screen.getByRole('button', { name: 'Бізнес' }));
    expect(routerPushMock).toHaveBeenCalledWith('/rent/kyiv/business');
  });

  it('applies category price filters when picked without a cityParam', () => {
    const onFilterChange = vi.fn();
    render(<CategorySelector onFilterChange={onFilterChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Економ' }));
    // economy => { maxPrice: 30 } (no minPrice)
    expect(onFilterChange).toHaveBeenCalledWith(undefined, 30);
  });

  it('highlights the currently selected category', () => {
    render(<CategorySelector currentCategory={RentCarCategory.PREMIUM} />);
    expect(screen.getByRole('button', { name: 'Преміум' }).className).toMatch(/border-brand-accent/);
  });
});
