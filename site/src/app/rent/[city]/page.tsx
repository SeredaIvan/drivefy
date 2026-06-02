import React from 'react';
import { getAllCities } from '@/services/server/cities';
import { getPopularCarsByCity } from '@/services/server/cars';
import CityRentPageClient from './CityRentPageClient';
import { ICity } from '@/common/types/cities';
import { CitiesService } from '@/services/cities.service';
import {ICar} from "@common/types";

interface PageProps {
  params: Promise<{ city: string }>;
}

export default async function CityRentPage({ params }: PageProps) {
  const { city: cityParam } = await params;
  
  // 1. Fetch cities to find the ID
  const cities: ICity[] = await getAllCities();
  const city = CitiesService.findCityInList(cities, cityParam);
  
  let initialCars: ICar[] = [];
  
  if (city) {
    // 2. Fetch cars for this city
    initialCars = await getPopularCarsByCity(city.id);
  }

  return (
    <CityRentPageClient 
      cityParam={decodeURIComponent(cityParam)} 
      initialCity={city}
      initialCars={initialCars} 
    />
  );
}
