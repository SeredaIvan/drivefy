'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import { IPickupPoint } from '@/common/types/locations';

const PickupPointsMap = dynamic(() => import('@/components/ui/PickupPointsMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[400px] w-full bg-gray-100 animate-pulse rounded-2xl border border-gray-100" />
  ),
});

interface CompanyMapSectionProps {
  points: IPickupPoint[];
  centerPoint?: string;
  zoom?: number;
}

export const CompanyMapSection: React.FC<CompanyMapSectionProps> = ({
  points,
  centerPoint,
  zoom,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-xl font-bold text-brand-navy">Ми на карті</h3>
      <PickupPointsMap points={points} centerPoint={centerPoint} zoom={zoom} />
    </div>
  );
};
