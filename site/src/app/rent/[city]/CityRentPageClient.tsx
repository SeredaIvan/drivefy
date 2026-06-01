'use client';

import React from 'react';
import { useGetCitiesQuery } from '@/services/features/cities.api';
import { useGetPopularCarsByCityQuery } from '@/services/features/cars.api';
import { CarCard } from '@/components/CarCard';
import { CitiesService } from '@/services/cities.service';
import { ICity } from '@/common/types/cities';
import { ICar } from '@/common/types/cars';

interface Props {
  cityParam: string;
  initialCity?: ICity;
  initialCars?: ICar[];
}

export default function CityRentPageClient({ cityParam, initialCity, initialCars = [] }: Props) {
  // 1. Get all cities to find the ID, fallback to initialCity if present
  const { data: citiesData } = useGetCitiesQuery(undefined, {
    skip: !!initialCity
  });
  
  const cities = citiesData?.items || (initialCity ? [initialCity] : []);
  
  // 2. Find the city object
  const city = initialCity || CitiesService.findCityInList(cities, cityParam);
  
  // 3. Get cars for this city, fallback to initialCars
  const { data: carsData, isLoading } = useGetPopularCarsByCityQuery(city?.id as number, {
    skip: !city?.id || initialCars.length > 0
  });

  const cars = carsData?.items || initialCars;

  if (!city) {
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
            Оренда авто в місті {CitiesService.formatDisplayName(city.name)}
          </h1>
          <p className="text-[18px] text-gray-500">
            Знайдено {cars.length} популярних пропозицій
          </p>
        </div>
        
        {isLoading ? (
          <div className="text-center py-10 text-brand-navy">Шукаємо найкращі авто...</div>
        ) : cars.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 justify-items-center">
            {cars.map(car => (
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
