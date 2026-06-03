'use client';

import React from 'react';
import { RentalsManagement } from '@/features/rentals/components/RentalsManagement';
import { IPaginatedResponse } from '@/common/types/api';
import { IRental } from '@/common/types/rentals';

interface RentalsClientProps {
  initialData: IPaginatedResponse<IRental>;
  searchParams: any;
}

export default function RentalsClient({ initialData, searchParams }: RentalsClientProps) {
  return (
    <RentalsManagement 
      initialData={initialData} 
      searchParams={searchParams} 
    />
  );
}
