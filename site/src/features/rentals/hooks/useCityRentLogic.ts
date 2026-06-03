import { useGetCitiesQuery } from '@/features/locations/api/locations.api';
import { useGetPopularCarsByCityQuery } from '@/features/fleet/api/cars.api';
import { LocationService } from '@/features/locations/services/location.service';
import { ICity } from '@/common/types/cities';
import { ICar } from '@/common/types/cars';

interface UseCityRentLogicProps {
  cityParam: string;
  initialCity?: ICity;
  initialCars?: ICar[];
}

export const useCityRentLogic = ({ cityParam, initialCity, initialCars = [] }: UseCityRentLogicProps) => {
  // 1. Get all cities to find the ID, fallback to initialCity if present
  const { data: citiesData } = useGetCitiesQuery(undefined, {
    skip: !!initialCity
  });
  
  const cities = citiesData?.items || (initialCity ? [initialCity] : []);
  
  // 2. Find the city object
  const city = initialCity || LocationService.findCityInList(cities, cityParam);
  
  // 3. Get cars for this city, fallback to initialCars
  const { data: carsData, isLoading } = useGetPopularCarsByCityQuery(city?.id as number, {
    skip: !city?.id || initialCars.length > 0
  });

  const cars = carsData?.items || initialCars;

  return {
    state: {
      city,
      cars,
      isLoading,
    },
    formatCityName: LocationService.formatCityName
  };
};
