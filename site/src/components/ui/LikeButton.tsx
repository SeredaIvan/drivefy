'use client';

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavorite, selectFavoritesItems, selectIsFavoritesRehydrated } from '@/store/favorites.slice';
import { useToggleFavoriteServerMutation } from '@/services/features/favorites.api';
import { selectIsAuthenticated } from '@/store/auth.slice';

interface LikeButtonProps {
  carId: string;
  className?: string;
  children?: React.ReactNode;
  iconOnly?: boolean;
}

export const LikeButton: React.FC<LikeButtonProps> = ({ carId, className = '', children, iconOnly = false }) => {
  const dispatch = useDispatch();
  const [mounted, setMounted] = useState(false);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const favoriteItems = useSelector(selectFavoritesItems);
  const isFavoritesRehydrated = useSelector(selectIsFavoritesRehydrated);
  
  const isLiked = isFavoritesRehydrated && favoriteItems.includes(carId);
  const [toggleFavoriteServer] = useToggleFavoriteServerMutation();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault(); 
    e.stopPropagation();
    
    // Optimistic UI update
    dispatch(toggleFavorite(carId));

    // If authenticated, sync with server
    if (isAuthenticated) {
      toggleFavoriteServer(carId).catch(() => {
        // Revert on failure
        dispatch(toggleFavorite(carId));
      });
    }
  };

  const defaultClasses = iconOnly 
    ? `absolute top-3 right-3 z-10 p-2 rounded-full bg-white/70 backdrop-blur-sm hover:bg-white transition-colors duration-200 ${className}`
    : className;

  // IMPORTANT: For hydration stability, the initial client render MUST match the server render exactly.
  // The server always renders the "unliked" state because it doesn't have access to LocalStorage.
  if (!mounted) {
    return (
      <button
        className={defaultClasses}
        aria-label="Add to favorites"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#4B5563"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-all duration-200"
        >
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
        {children}
      </button>
    );
  }

  // Final client render with actual state
  return (
    <button
      onClick={handleToggle}
      className={defaultClasses}
      aria-label={isLiked ? 'Remove from favorites' : 'Add to favorites'}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill={isLiked ? '#FF3B30' : 'none'}
        stroke={isLiked ? '#FF3B30' : '#4B5563'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="transition-all duration-200"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
      {children}
    </button>
  );
};
