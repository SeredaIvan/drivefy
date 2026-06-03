'use client';

import React from 'react';
import { PickupPointsManagement } from '@/features/locations/components/PickupPointsManagement';
import { IPaginatedResponse } from '@/common/types/api';
import { IPickupPoint } from '@/services/features/pickup-points.api';

interface PickupPointsClientProps {
  initialData: IPaginatedResponse<IPickupPoint>;
  searchParams: any;
}

export default function PickupPointsClient({ initialData, searchParams }: PickupPointsClientProps) {
  return (
    <PickupPointsManagement 
      initialData={initialData} 
      searchParams={searchParams} 
    />
  );
}
