import { describe, it, expect, vi, beforeEach } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithStore } from '@/test/test-utils';
import { makeUser } from '@/test/fixtures';

const serverMock = vi.fn();
vi.mock('@/services/features/favorites.api', () => ({
  useToggleFavoriteServerMutation: () => [serverMock, {}],
}));

import { LikeButton } from './LikeButton';

const rehydrated = (items: string[] = []) => ({
  favorites: { items, isRehydrated: true },
});

describe('LikeButton', () => {
  beforeEach(() => {
    serverMock.mockReset();
    serverMock.mockResolvedValue({});
  });

  it('renders the liked state when the car is a favorite', () => {
    renderWithStore(<LikeButton carId="car-1" />, { preloadedState: rehydrated(['car-1']) });
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Remove from favorites');
  });

  it('renders the unliked state when the car is not a favorite', () => {
    renderWithStore(<LikeButton carId="car-1" />, { preloadedState: rehydrated([]) });
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Add to favorites');
  });

  it('optimistically toggles without a server call when unauthenticated', () => {
    const { store } = renderWithStore(<LikeButton carId="car-1" />, {
      preloadedState: rehydrated([]),
    });
    fireEvent.click(screen.getByRole('button'));
    expect(store.getState().favorites.items).toContain('car-1');
    expect(serverMock).not.toHaveBeenCalled();
  });

  it('toggles and syncs with the server when authenticated', () => {
    const { store } = renderWithStore(<LikeButton carId="car-1" />, {
      preloadedState: {
        ...rehydrated([]),
        auth: { isAuthenticated: true, user: makeUser(), token: 't', isInitialized: true },
      },
    });
    fireEvent.click(screen.getByRole('button'));
    expect(store.getState().favorites.items).toContain('car-1');
    expect(serverMock).toHaveBeenCalledWith('car-1');
  });

  it('reverts the optimistic update when the server call fails', async () => {
    serverMock.mockRejectedValue(new Error('boom'));
    const { store } = renderWithStore(<LikeButton carId="car-1" />, {
      preloadedState: {
        ...rehydrated([]),
        auth: { isAuthenticated: true, user: makeUser(), token: 't', isInitialized: true },
      },
    });
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(store.getState().favorites.items).not.toContain('car-1'));
  });

  it('applies absolute positioning classes in iconOnly mode', () => {
    renderWithStore(<LikeButton carId="car-1" iconOnly />, { preloadedState: rehydrated([]) });
    expect(screen.getByRole('button').className).toMatch(/absolute/);
  });

  it('stops click propagation to parent handlers', () => {
    const parentClick = vi.fn();
    renderWithStore(
      <div onClick={parentClick}>
        <LikeButton carId="car-1" />
      </div>,
      { preloadedState: rehydrated([]) },
    );
    fireEvent.click(screen.getByRole('button'));
    expect(parentClick).not.toHaveBeenCalled();
  });
});
