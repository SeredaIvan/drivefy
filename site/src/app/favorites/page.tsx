'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useGetFleetQuery } from '@/services/features/cars.api';
import { CarCard } from '@/components/CarCard';
import { selectFavoritesItems, selectIsFavoritesRehydrated } from '@/store/favorites.slice';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { H1 } from '@/components/ui/H1';
import { CarList } from '@/features/rentals/components/CarList';

const FavoritesPage = () => {
  const favoriteIds = useSelector(selectFavoritesItems);
  const isRehydrated = useSelector(selectIsFavoritesRehydrated);

  const { data, isLoading, isError } = useGetFleetQuery(
    { ids: favoriteIds, limit: 100 },
    { skip: !isRehydrated || favoriteIds.length === 0 },
  );

  // 1. Loading state (Rehydrating from LocalStorage)
  if (!isRehydrated) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-accent"></div>
      </div>
    );
  }

  // 2. Empty state (After rehydration, still no IDs)
  if (favoriteIds.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] flex flex-col">
        <div className="bg-white border-b border-gray-100">
          <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8 md:py-12">
            <H1 className="text-[32px] md:text-[48px]">Збережені авто</H1>
          </div>
        </div>

        <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-12 flex-1 w-full flex items-center justify-center">
          <div className="bg-white rounded-[32px] p-16 shadow-sm border border-gray-100 text-center max-w-2xl">
            <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#9CA3AF"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-brand-navy mb-4">
              У вас поки немає збережених авто
            </h1>
            <p className="text-gray-500 mb-8">
              Натисніть на сердечко на сторінці автомобіля, щоб зберегти його тут і повернутися до
              нього пізніше.
            </p>
            <Button link="/rent" width="240px" height="56px" className="mx-auto">
              Перейти до каталогу
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const searchMoreBanner = (
    <div className="w-full lg:max-w-[1146px] bg-white p-8 rounded-[32px] border border-gray-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="flex flex-col gap-2 text-center md:text-left">
        <h3 className="text-[24px] font-bold text-brand-navy">Шукаєте щось інше?</h3>
        <p className="text-gray-500 max-w-md">
          Наш каталог постійно оновлюється. Перегляньте всі доступні варіанти в нашому повному
          списку авто.
        </p>
      </div>
      <Button link="/rent" width="200px" height="56px" className="shrink-0">
        Шукати ще
      </Button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FB]">
      {/* Page Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8 md:py-12">
          <div className="flex flex-col gap-2">
            <H1 className="text-[32px] md:text-[48px]">
              Збережені <span className="text-brand-accent">автомобілі</span>
            </H1>
            <p className="text-gray-500 text-lg md:text-xl max-w-2xl">
              Список автомобілів, які вам сподобалися. Ви можете повернутися до них у будь-який час.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Sidebar - Used for spacing consistency */}
          <aside className="w-full lg:w-[320px] lg:shrink-0 hidden lg:block" />

          {/* Cars Content */}
          <main className="flex-1 w-full min-w-0">
            {isError ? (
              <div className="bg-white rounded-[24px] p-12 text-center border border-gray-100">
                <p className="text-red-500 font-bold text-lg">
                  Сталася помилка при завантаженні збережених авто.
                </p>
                <Button onClick={() => window.location.reload()} className="mt-4 mx-auto">
                  Оновити сторінку
                </Button>
              </div>
            ) : (
              <CarList
                cars={data?.items || []}
                total={data?.items.length || 0}
                isLoading={isLoading}
                bottomBanner={searchMoreBanner}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default FavoritesPage;
