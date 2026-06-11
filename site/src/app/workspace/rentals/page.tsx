import React from 'react';
import RentalsClient from './RentalsClient';
import { getRentals } from '@/services/server/rentals';
import { DEFAULT_PAGE_SIZE } from "@common";

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function RentalsPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  
  const query = {
    page: Number(resolvedSearchParams.page) || 1,
    limit: Number(resolvedSearchParams.limit) || DEFAULT_PAGE_SIZE,
    search: resolvedSearchParams.search as string,
    status: resolvedSearchParams.status as string,
    carId: resolvedSearchParams.carId as string,
    sortBy: resolvedSearchParams.sortBy as string,
    sortOrder: (resolvedSearchParams.sortOrder as 'ASC' | 'DESC') || 'DESC',
  };

  const initialData = await getRentals(query);

  return (
    <RentalsClient 
      initialData={initialData} 
      searchParams={resolvedSearchParams} 
    />
  );
}
