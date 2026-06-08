'use client';

import React from 'react';
import { RentalsManagement } from '@/features/rentals/components/RentalsManagement';
import { IPaginatedResponse } from "@common";
import { IRental } from "@common";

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
