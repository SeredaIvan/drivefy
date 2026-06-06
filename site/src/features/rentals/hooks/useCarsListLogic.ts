import { useGetFleetQuery } from '@/features/fleet/api/cars.api';
import { FilterState } from './useCarFilters';
import { useGetCitiesQuery } from '@/features/locations/api/locations.api';
import { useGetCarBrandsQuery, useGetCarModelsQuery, useGetCarTypesQuery, useGetFuelTypesQuery, useGetTransmissionTypesQuery } from '@/features/fleet/api/cars.api';
import { CarStatus } from '@/common/types';

interface UseCarsListLogicProps {
  filters: FilterState;
  popularSort?: 'viewsCount' | 'ordersCount';
  limit?: number;
}

export const useCarsListLogic = ({ filters, popularSort = 'viewsCount', limit = 20 }: UseCarsListLogicProps) => {
  // We only fetch AVAILABLE cars for the public rental page
  // The filter keys (brandIds, modelIds, typeIds, fuelTypeIds, transmissionTypeIds) match the updated backend DTO
  const queryParams = {
    ...filters,
    popularSort: filters.popularSort || popularSort,
    limit,
    status: CarStatus.AVAILABLE,
  };

  const { data: carsData, isLoading, isFetching } = useGetFleetQuery(queryParams);

  // Fetch reference data for filters
  const { data: citiesData, isLoading: isLoadingCities } = useGetCitiesQuery();
  const { data: brandsData, isLoading: isLoadingBrands } = useGetCarBrandsQuery();
  const { data: typesData, isLoading: isLoadingTypes } = useGetCarTypesQuery();
  
  // Fetch models for ALL selected brands if any
  const selectedBrandIds = filters.brandIds || [];
  const { data: modelsData, isLoading: isLoadingModels } = useGetCarModelsQuery(
    selectedBrandIds.length > 0 ? selectedBrandIds : undefined, 
    { skip: selectedBrandIds.length === 0 }
  );

  const { data: fuelTypesData, isLoading: isLoadingFuel } = useGetFuelTypesQuery();
  const { data: transmissionsData, isLoading: isLoadingTransmissions } = useGetTransmissionTypesQuery();

  return {
    state: {
      cars: carsData?.items || [],
      total: carsData?.total || 0,
      isLoading: isLoading || isFetching,
      isFiltersLoading: isLoadingCities || isLoadingBrands || isLoadingFuel || isLoadingTransmissions || isLoadingModels || isLoadingTypes,
    },
    referenceData: {
      cities: citiesData?.items || [],
      brands: brandsData?.items || [],
      models: modelsData?.items || [],
      types: typesData?.items || [],
      fuelTypes: fuelTypesData?.items || [],
      transmissions: transmissionsData?.items || [],
    }
  };
};
