import React from 'react';
import PickupPointsClient from './PickupPointsClient';
import { getCompanyPickupPoints } from '@/services/server/pickup-points';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function PickupPointsPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;

  const query = {
    page: Number(resolvedSearchParams.page) || 1,
    limit: Number(resolvedSearchParams.limit) || 10,
    search: resolvedSearchParams.search as string,
    city: resolvedSearchParams.city as string,
    isSalon:
      resolvedSearchParams.isSalon === 'true'
        ? true
        : resolvedSearchParams.isSalon === 'false'
          ? false
          : undefined,
    sortBy: resolvedSearchParams.sortBy as string,
    sortOrder: (resolvedSearchParams.sortOrder as 'ASC' | 'DESC') || 'DESC',
  };

  const initialData = await getCompanyPickupPoints(query);

  return <PickupPointsClient initialData={initialData} searchParams={resolvedSearchParams} />;
}
