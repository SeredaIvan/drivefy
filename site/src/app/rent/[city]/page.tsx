import React from 'react';
import { getAllCities } from '@/services/server/cities';
import { getPopularCarsByCity } from '@/services/server/cars';
import CityRentPageClient from './CityRentPageClient';
import { ICity } from '@/common/types/cities';

interface PageProps {
  params: Promise<{ city: string }>;
}

export default async function CityRentPage({ params }: PageProps) {
  const { city: cityParam } = await params;
  
  // 1. Fetch cities to find the ID
  const cities: ICity[] = await getAllCities();
  const city = cities.find(c => c.name.toLowerCase() === cityParam.toLowerCase());
  
  let initialCars = [];
  
  if (city) {
    // 2. Fetch cars for this city
    initialCars = await getPopularCarsByCity(city.id);
  }

  return (
    <CityRentPageClient 
      cityParam={cityParam} 
      initialCity={city}
      initialCars={initialCars} 
    />
  );
}
