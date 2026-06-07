'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { useGetFleetQuery } from '@/services/features/cars.api';
import { CarCard } from '@/components/CarCard';
import { selectFavoritesItems, selectIsFavoritesRehydrated } from '@/store/favorites.slice';
import Link from "next/link";

const FavoritesPage = () => {
  const favoriteIds = useSelector(selectFavoritesItems);
  const isRehydrated = useSelector(selectIsFavoritesRehydrated);
  
  const { data, isLoading, isError } = useGetFleetQuery(
    { ids: favoriteIds, limit: 100 },
    { skip: !isRehydrated || favoriteIds.length === 0 }
  );

  // 1. Loading state (Rehydrating from LocalStorage)
  if (!isRehydrated) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-12">
        <div className="animate-pulse">
           <div className="h-12 w-64 bg-gray-100 rounded-lg mb-10" />
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
             {[...Array(4)].map((_, i) => (
               <div key={i} className="w-[366px] h-[481px] bg-gray-50 rounded-[16px]" />
             ))}
           </div>
        </div>
      </div>
    );
  }

  // 2. Empty state (After rehydration, still no IDs)
  if (favoriteIds.length === 0) {
    return (
      <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-12 text-center">
        <div className="bg-white rounded-[32px] p-16 shadow-sm border border-gray-100">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-brand-navy mb-4">У вас поки немає збережених авто</h1>
          <p className="text-gray-500 max-w-md mx-auto mb-8">
            Натисніть на сердечко на картці автомобіля, щоб зберегти його тут і повернутися до нього пізніше.
          </p>
          <Link href="/rent" className="inline-flex items-center justify-center px-8 py-4 bg-brand-navy text-white font-bold rounded-2xl hover:bg-brand-navy/90 transition-colors">
            Перейти до каталогу
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 md:px-8 py-12">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-[32px] md:text-[40px] font-extrabold text-brand-navy leading-tight">
            Збережені <span className="text-brand-accent">автомобілі</span>
          </h1>
          <p className="text-gray-500 mt-2 font-medium">
            Список автомобілів, які вам сподобалися ({favoriteIds.length})
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="w-[366px] h-[481px] bg-white rounded-[16px] animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : isError ? (
        <div className="text-center py-20">
          <p className="text-red-500 font-bold">Сталася помилка при завантаженні збережених авто.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {data?.items.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesPage;
