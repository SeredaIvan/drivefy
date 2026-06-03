'use client';

import React from 'react';
import { FleetManagement } from '@/features/fleet/components/FleetManagement';
import { IPaginatedResponse } from '@/common/types/api';
import { ICar } from '@/common/types/cars';

interface CarsClientProps {
  initialData: IPaginatedResponse<ICar>;
  searchParams: any;
}

export default function CarsClient({ initialData, searchParams }: CarsClientProps) {
  return (
    <FleetManagement 
      initialData={initialData} 
      searchParams={searchParams} 
    />
  );
}
