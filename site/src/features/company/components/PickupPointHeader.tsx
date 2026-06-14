'use client';

import React from 'react';
import { IPickupPoint } from '@/services/features/pickup-points.api';

interface PickupPointHeaderProps {
  point: IPickupPoint;
}

export const PickupPointHeader: React.FC<PickupPointHeaderProps> = ({ point }) => {
  return (
    <>
      {/* 1. Header Title Block */}
      <div className="flex flex-col gap-2 mb-8">
        <div className="flex items-center gap-2">
          <span
            className={`text-[10px] px-3 py-1 rounded-full font-extrabold uppercase tracking-wider ${point.isSalon ? 'bg-brand-accent text-white' : 'bg-brand-navy text-white'}`}
          >
            {point.isSalon ? 'Автосалон' : 'Точка видачі'}
          </span>
          <span className="text-gray-300">·</span>
          <span className="text-gray-400 font-bold text-sm">{point.city?.name}</span>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-brand-navy">{point.name}</h1>
      </div>
    </>
  );
};
