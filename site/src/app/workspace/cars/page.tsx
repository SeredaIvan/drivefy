import React from 'react';
import CarsClient from './CarsClient';
import { getCars } from '@/services/server/cars';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function CarsPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  
  const query = {
    page: Number(resolvedSearchParams.page) || 1,
    limit: Number(resolvedSearchParams.limit) || 10,
    search: resolvedSearchParams.search as string,
    status: resolvedSearchParams.status as string,
    brandIds: resolvedSearchParams.brandIds as string | string[],
    typeId: resolvedSearchParams.typeId as string,
    fuelTypeIds: resolvedSearchParams.fuelTypeIds as string | string[],
    transmissionTypeIds: resolvedSearchParams.transmissionTypeIds as string | string[],
    cityId: resolvedSearchParams.cityId as string,
    popularSort: resolvedSearchParams.popularSort as string,
    sortBy: resolvedSearchParams.sortBy as string,
    sortOrder: (resolvedSearchParams.sortOrder as 'ASC' | 'DESC') || 'DESC',
  };

  const initialData = await getCars(query);

  return (
    <CarsClient 
      initialData={initialData} 
      searchParams={resolvedSearchParams} 
    />
  );
}
