import React from 'react';
import EmployeesClient from './EmployeesClient';
import { getCompanyEmployees } from '@/services/server/users';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function EmployeesPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  
  const query = {
    page: Number(resolvedSearchParams.page) || 1,
    limit: Number(resolvedSearchParams.limit) || 10,
    search: resolvedSearchParams.search as string,
    role: resolvedSearchParams.role as string,
    sortBy: resolvedSearchParams.sortBy as string,
    sortOrder: (resolvedSearchParams.sortOrder as 'ASC' | 'DESC') || 'DESC',
  };

  const initialData = await getCompanyEmployees(query);

  return (
    <EmployeesClient 
      initialData={initialData} 
      searchParams={resolvedSearchParams} 
    />
  );
}
