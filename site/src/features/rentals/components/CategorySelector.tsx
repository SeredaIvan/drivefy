'use client';

import React from 'react';
import { useRouter, useParams } from 'next/navigation';
import { RENT_CAR_CATEGORIES, RentCarCategory } from '@common';
import { Select } from '@/components/ui/Select';

interface CategorySelectorProps {
  currentCategory?: RentCarCategory;
  cityParam?: string;
  onFilterChange?: (minPrice?: number, maxPrice?: number) => void;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({
  currentCategory,
  cityParam,
  onFilterChange,
}) => {
  const router = useRouter();

  const handleCategoryChange = (categoryId: string | number) => {
    if (categoryId === 'all') {
      if (cityParam) {
        router.push(`/rent/${cityParam}`);
      } else {
        onFilterChange?.(undefined, undefined);
      }
      return;
    }

    const categoryInfo = RENT_CAR_CATEGORIES[categoryId as RentCarCategory];

    if (cityParam) {
      router.push(`/rent/${cityParam}/${categoryId}`);
    } else {
      // Fallback: update filters directly if not on a city-specific page
      onFilterChange?.(categoryInfo.minPrice, categoryInfo.maxPrice);
    }
  };

  const categories = Object.values(RENT_CAR_CATEGORIES);

  // Icons for categories
  const getIcon = (id: RentCarCategory) => {
    switch (id) {
      case RentCarCategory.ECONOMY:
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      case RentCarCategory.BUSINESS:
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        );
      case RentCarCategory.PREMIUM:
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z"
            />
          </svg>
        );
      /* case RentCarCategory.MINIVAN:
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        );
      case RentCarCategory.MICROBUS:
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-10V4m0 10V4m-4 10V4m0 10V4" />
          </svg>
        );*/
      default:
        return null;
    }
  };

  return (
    <div className="w-full">
      {/* Desktop Version: Vertical Cards in a horizontal row */}
      <div className="hidden lg:flex gap-4 justify-between">
        <button
          onClick={() => handleCategoryChange('all')}
          className={`flex-1 flex flex-col items-center justify-center p-6 rounded-[24px] border-2 transition-all duration-300 gap-3
            ${
              !currentCategory
                ? 'bg-brand-accent/5 border-brand-accent shadow-md shadow-brand-accent/10'
                : 'bg-white border-gray-100 hover:border-brand-accent/30 hover:bg-gray-50'
            }`}
        >
          <div className={`${!currentCategory ? 'text-brand-accent' : 'text-gray-400'}`}>
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M4 6h16M4 10h16M4 14h16M4 18h16"
              />
            </svg>
          </div>
          <span
            className={`font-bold text-sm uppercase tracking-wide ${!currentCategory ? 'text-brand-navy' : 'text-gray-500'}`}
          >
            Всі авто
          </span>
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategoryChange(cat.id)}
            className={`flex-1 flex flex-col items-center justify-center p-6 rounded-[24px] border-2 transition-all duration-300 gap-3
              ${
                currentCategory === cat.id
                  ? 'bg-brand-accent/5 border-brand-accent shadow-md shadow-brand-accent/10'
                  : 'bg-white border-gray-100 hover:border-brand-accent/30 hover:bg-gray-50'
              }`}
          >
            <div
              className={`${currentCategory === cat.id ? 'text-brand-accent' : 'text-gray-400'}`}
            >
              {getIcon(cat.id)}
            </div>
            <span
              className={`font-bold text-sm uppercase tracking-wide ${currentCategory === cat.id ? 'text-brand-navy' : 'text-gray-500'}`}
            >
              {cat.name}
            </span>
          </button>
        ))}
      </div>

      {/* Mobile Version: Select component */}
      <div className="lg:hidden w-full">
        <Select
          label="Клас автомобіля"
          options={[
            { label: 'Всі класи', value: 'all' },
            ...categories.map((cat) => ({ label: cat.name, value: cat.id })),
          ]}
          value={currentCategory || 'all'}
          onChange={handleCategoryChange}
          placeholder="Оберіть клас авто"
        />
      </div>
    </div>
  );
};
