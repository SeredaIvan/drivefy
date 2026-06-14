'use client';

import React, { useState, useEffect, useRef } from 'react';

interface FloatingFilterButtonProps {
  onClick: () => void;
  activeFiltersCount: number;
  triggerRef: React.RefObject<HTMLDivElement | null>;
}

export const FloatingFilterButton: React.FC<FloatingFilterButtonProps> = ({
  onClick,
  activeFiltersCount,
  triggerRef,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isFooterVisible, setIsFooterVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!triggerRef.current) return;

      const rect = triggerRef.current.getBoundingClientRect();
      // Show button when the sentinel (triggerRef) top is above the viewport
      setIsVisible(rect.top < -100);
    };

    // Observer to detect when footer is in view
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsFooterVisible(entry.isIntersecting);
      },
      { threshold: 0.1 },
    );

    const footer = document.getElementById('main-footer');
    if (footer) observer.observe(footer);

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (footer) observer.unobserve(footer);
    };
  }, [triggerRef]);

  const shouldShow = isVisible && !isFooterVisible;

  return (
    <div
      className={`
      fixed bottom-10 left-4 right-4 md:left-auto md:right-8 md:w-[320px] z-[9999] transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] lg:hidden
      ${shouldShow ? 'translate-y-0 opacity-100 scale-100 pointer-events-auto' : 'translate-y-20 opacity-0 scale-95 pointer-events-none'}
    `}
    >
      <button
        onClick={(e) => {
          e.preventDefault();
          onClick();
        }}
        className="w-full flex items-center justify-center gap-3 bg-white/90 backdrop-blur-md text-brand-navy p-4 rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.12)] hover:bg-white active:scale-[0.98] transition-all border border-gray-200/50"
      >
        <div className="relative flex items-center justify-center">
          <svg
            className="w-5 h-5 text-brand-accent"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
            />
          </svg>
          {activeFiltersCount > 0 && (
            <span className="absolute -top-2.5 -right-2.5 w-5 h-5 bg-brand-accent text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-sm ring-2 ring-white animate-in zoom-in duration-300">
              {activeFiltersCount}
            </span>
          )}
        </div>
        <span className="font-bold whitespace-nowrap text-[16px]">Фільтри та сортування</span>
      </button>
    </div>
  );
};
