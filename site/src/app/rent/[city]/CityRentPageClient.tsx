'use client';

import React, { useRef } from 'react';
import { useCarFilters } from '@/features/rentals/hooks/useCarFilters';
import { useCarsListLogic } from '@/features/rentals/hooks/useCarsListLogic';
import { CarFiltersPanel } from '@/features/rentals/components/CarFiltersPanel';
import { CarList } from '@/features/rentals/components/CarList';
import { ICity } from '@/common/types/cities';
import { ICar } from '@/common/types/cars';
import { LocationService } from '@/features/locations/services/location.service';
import { IRentCarCategoryInfo } from '@/common/constants/rent-categories';
import { CategorySelector } from '@/features/rentals/components/CategorySelector';
import { FloatingFilterButton } from '@/features/rentals/components/FloatingFilterButton';

interface Props {
  cityParam: string;
  initialCity?: ICity;
  initialCars?: ICar[];
  initialCategory?: IRentCarCategoryInfo;
}

export default function CityRentPageClient({ cityParam, initialCity, initialCars = [], initialCategory }: Props) {
  const lockedCityId = initialCity?.id;
  const filterTriggerRef = useRef<HTMLDivElement>(null);

  const { 
    filters, 
    updateFilter, 
    toggleArrayFilter,
    clearFilters, 
    isMobileFiltersOpen, 
    toggleMobileFilters 
  } = useCarFilters(
    { 
      cityId: lockedCityId,
      minPrice: initialCategory?.minPrice,
      maxPrice: initialCategory?.maxPrice,
    }, 
    ['cityId'] 
  );
  
  const { state, referenceData } = useCarsListLogic({ 
    filters,
    popularSort: filters.popularSort
  });

  // Determine if we are using filtered results or initial data
  const hasActiveFilters = Object.entries(filters).some(([key, value]) => {
    if (key === 'cityId') return false;
    // Price filters coming from category shouldn't count as "active change" to override initialCars if they are already applied SSR
    if (initialCategory && (key === 'minPrice' || key === 'maxPrice')) {
       if (value === initialCategory.minPrice || value === initialCategory.maxPrice) return false;
    }
    if (Array.isArray(value)) return value.length > 0;
    return value !== undefined && value !== null && value !== '';
  });

  const displayCars = (hasActiveFilters || state.cars.length > 0) ? state.cars : initialCars;
  const displayTotal = (hasActiveFilters || state.cars.length > 0) ? state.total : initialCars.length;

  const activeFiltersCount = Object.entries(filters).filter(([key, value]) => {
    if (key === 'cityId' || key === 'popularSort') return false;
    if (Array.isArray(value)) return value.length > 0;
    return value !== undefined && value !== null && value !== '';
  }).length;

  if (!initialCity) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F8F9FB] p-8">
        <h1 className="text-[24px] font-bold text-brand-warn mb-4">
          Місто "{cityParam}" не знайдено
        </h1>
        <p className="text-gray-600">Будь ласка, оберіть інше місто зі списку в меню.</p>
      </div>
    );
  }

  const formattedCityName = LocationService.formatCityName(initialCity.name);
  const pageTitle = initialCategory 
    ? `Оренда авто класу "${initialCategory.name}" в ${formattedCityName}`
    : `Оренда авто в ${formattedCityName}`;

  return (
    <div className="min-h-screen bg-[#F8F9FB]">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8 md:py-12">
          <div className="flex flex-col gap-2">
            <h1 className="text-[32px] md:text-[48px] font-bold text-brand-navy leading-tight">
              {pageTitle}
            </h1>
            <p className="text-gray-500 text-lg md:text-xl max-w-2xl">
              {initialCategory 
                ? `Найкращі пропозиції сегменту ${initialCategory.name} у місті ${formattedCityName}. Обирайте надійні авто для комфортних поїздок.`
                : `Знайдіть ідеальний автомобіль для поїздок по місту ${formattedCityName} та за його межами.`}
            </p>
          </div>

          {/* Desktop Category Cards */}
          <div className="mt-10 hidden lg:block">
            <CategorySelector 
              currentCategory={initialCategory?.id} 
              cityParam={cityParam} 
            />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8">
        {/* Mobile Category Select - At the very top */}
        <div className="lg:hidden mb-6">
          <CategorySelector 
            currentCategory={initialCategory?.id} 
            cityParam={cityParam} 
          />
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start relative">
          
          {/* Sentinel for floating button visibility */}
          <div ref={filterTriggerRef} className="absolute top-0 left-0 w-full h-10 pointer-events-none -z-10" />

          {/* Filters Sidebar */}
          <aside className="w-full lg:w-[320px] lg:shrink-0">
            {/* Mobile Filter Toggle Button */}
            <div className="lg:hidden mb-6">
              <button 
                onClick={toggleMobileFilters}
                className="w-full flex items-center justify-center gap-3 bg-white border border-gray-200 p-4 rounded-2xl shadow-sm text-brand-navy font-bold hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5 text-brand-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
                Фільтри та сортування
              </button>
            </div>

            <CarFiltersPanel 
              filters={filters}
              updateFilter={updateFilter}
              toggleArrayFilter={toggleArrayFilter}
              clearFilters={clearFilters}
              referenceData={referenceData}
              isLoading={state.isFiltersLoading}
              isOpenMobile={isMobileFiltersOpen}
              onCloseMobile={toggleMobileFilters}
              lockedFilters={['cityId']}
            />
          </aside>

          {/* Cars Content */}
          <main className="flex-1 w-full min-w-0">
            <CarList 
              cars={displayCars} 
              total={displayTotal} 
              isLoading={state.isLoading} 
            />
          </main>

        </div>
      </div>

      {/* Floating Filter Button (Shows when main trigger is out of view) */}
      <FloatingFilterButton 
        onClick={toggleMobileFilters}
        activeFiltersCount={activeFiltersCount}
        triggerRef={filterTriggerRef}
      />
    </div>
  );
}
