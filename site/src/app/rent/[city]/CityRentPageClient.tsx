'use client';

import React from 'react';
import { CarCard } from '@/components/CarCard';
import { useCityRentLogic } from '@/features/rentals/hooks/useCityRentLogic';
import { ICity } from '@/common/types/cities';
import { ICar } from '@/common/types/cars';

interface Props {
  cityParam: string;
  initialCity?: ICity;
  initialCars?: ICar[];
}

export default function CityRentPageClient({ cityParam, initialCity, initialCars = [] }: Props) {
  const { state, formatCityName } = useCityRentLogic({ cityParam, initialCity, initialCars });

  if (!state.city) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] bg-brand-light-gray p-8">
        <h1 className="text-[24px] font-bold text-brand-warn mb-4">
          Місто "{cityParam}" не знайдено
        </h1>
        <p className="text-gray-600">Будь ласка, оберіть місто зі списку в меню.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center min-h-screen p-8 bg-brand-light-gray">
      <div className="max-w-[1440px] w-full flex flex-col gap-12">
        <div className="flex flex-col gap-2">
          <h1 className="text-[36px] font-bold text-brand-navy">
            Оренда авто в місті {formatCityName(state.city.name)}
          </h1>
          <p className="text-[18px] text-gray-500">
            Знайдено {state.cars.length} популярних пропозицій
          </p>
        </div>
        
        {state.isLoading ? (
          <div className="text-center py-10 text-brand-navy">Шукаємо найкращі авто...</div>
        ) : state.cars.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 justify-items-center">
            {state.cars.map(car => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-[16px] border border-gray-100 shadow-sm w-full">
            <p className="text-[20px] text-gray-500 mb-2">На жаль, наразі немає доступних авто в цьому місті.</p>
            <p className="text-gray-400">Спробуйте інше місто або завітайте пізніше.</p>
          </div>
        )}
      </div>
    </div>
  );
}
