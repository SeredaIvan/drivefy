'use client';

import React from 'react';
import { IPickupPoint } from '@/services/features/pickup-points.api';
import { ContactButton } from '@/components/ui/ContactButton';

interface PickupPointDetailsProps {
  point: IPickupPoint;
}

const EnvironmentIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

const ClockIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

export const PickupPointDetails: React.FC<PickupPointDetailsProps> = ({ point }) => {
  return (
    <div className="bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 flex flex-col gap-6">
      <h3 className="text-xl font-bold text-brand-navy">Деталі локації</h3>

      <div className="flex flex-col gap-6">
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-brand-accent shrink-0 shadow-sm">
            <EnvironmentIcon />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 font-bold uppercase">Адреса</span>
            <span className="text-brand-navy font-bold">{point.address}</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-xs text-gray-400 font-bold uppercase">Контакти</span>
          <div className="flex flex-wrap gap-2">
            <ContactButton type="phone" value={point.phone} label="Подзвонити" />
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-brand-accent shrink-0 shadow-sm">
            <ClockIcon />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 font-bold uppercase">Графік роботи</span>
            <span className="text-brand-navy font-bold">Пн-Пт: 09:00 - 18:00</span>
            <span className="text-gray-400 text-xs font-medium">Сб-Нд: 10:00 - 16:00</span>
          </div>
        </div>
      </div>
    </div>
  );
};
