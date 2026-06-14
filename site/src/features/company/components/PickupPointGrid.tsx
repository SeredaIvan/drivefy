'use client';

import React from 'react';
import { IPickupPoint } from '@/common/types/locations';
import Link from 'next/link';

interface PickupPointGridProps {
  points: IPickupPoint[];
  onPointClick?: (point: IPickupPoint) => void;
}

const EnvironmentIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);

const ChevronRightIcon = () => (
  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M9 5l7 7-7 7" />
  </svg>
);

export const PickupPointGrid: React.FC<PickupPointGridProps> = ({ points, onPointClick }) => {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-xl font-bold text-brand-navy">Наші точки видачі</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {points.map((point) => (
          <Link
            key={point.id}
            href={`/company/pickup-point/${point.id}`}
            onClick={() => onPointClick?.(point)}
            className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-brand-accent transition-all group flex flex-col gap-2"
          >
            <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-brand-navy group-hover:bg-brand-accent group-hover:text-white transition-colors shadow-sm">
              <EnvironmentIcon />
            </div>
            <div className="flex flex-col mt-1">
              <span className="text-sm font-bold text-brand-navy line-clamp-1">{point.name}</span>
              <span className="text-[10px] text-gray-400 font-medium line-clamp-1">
                {point.city?.name}
              </span>
            </div>
            <div className="mt-auto pt-2 flex items-center justify-between text-[10px] font-bold text-brand-accent group-hover:translate-x-1 transition-transform">
              <span>Деталі</span>
              <ChevronRightIcon />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
