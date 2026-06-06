import React from 'react';
import { getAllCities } from '@/services/server/cities';
import { getCars } from '@/services/server/cars';
import CityRentPageClient from '../CityRentPageClient';
import { ICity } from '@/common/types/cities';
import { CitiesService } from '@/services/cities.service';
import { ICar } from "@common/types";
import { RENT_CAR_CATEGORIES, RentCarCategory } from '@/common/constants/rent-categories';
import { CarStatus } from '@/common/types';

interface PageProps {
  params: Promise<{ city: string; category: string }>;
}

export default async function CategoryRentPage({ params }: PageProps) {
  const { city: cityParam, category: categoryParam } = await params;
  
  // 1. Fetch cities
  const cities: ICity[] = await getAllCities();
  const city = CitiesService.findCityInList(cities, cityParam);
  
  // 2. Identify category
  const categoryInfo = RENT_CAR_CATEGORIES[categoryParam as RentCarCategory];
  
  let initialCars: ICar[] = [];
  let initialData: any = { items: [], total: 0 };
  
  if (city) {
    // 3. Prepare query for SSR
    const query: any = {
      cityId: city.id,
      status: CarStatus.AVAILABLE,
      limit: 20
    };
    
    if (categoryInfo?.minPrice) query.minPrice = categoryInfo.minPrice;
    if (categoryInfo?.maxPrice) query.maxPrice = categoryInfo.maxPrice;
    if (categoryInfo?.typeIds) query.typeIds = categoryInfo.typeIds;

    // 4. Fetch cars with category constraints
    initialData = await getCars(query);
    initialCars = initialData.items;
  }

  return (
    <CityRentPageClient 
      cityParam={decodeURIComponent(cityParam)} 
      initialCity={city}
      initialCars={initialCars}
      initialCategory={categoryInfo}
    />
  );
}
