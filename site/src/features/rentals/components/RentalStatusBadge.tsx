'use client';

import React from 'react';
import dayjs from 'dayjs';

interface RentalStatusBadgeProps {
  status: string;
  startDate?: string;
}

const STYLES: Record<string, { label: string; className: string }> = {
  upcoming: { label: 'Майбутнє', className: 'bg-blue-50 text-blue-600' },
  active: { label: 'Активне', className: 'bg-green-50 text-green-600' },
  completed: { label: 'Завершено', className: 'bg-gray-100 text-gray-500' },
  cancelled: { label: 'Скасовано', className: 'bg-red-50 text-red-600' },
  pending: { label: 'Очікує', className: 'bg-amber-50 text-amber-600' },
  awaiting_pickup: { label: 'Очікує видачі', className: 'bg-yellow-50 text-yellow-700' },
};

export const RentalStatusBadge: React.FC<RentalStatusBadgeProps> = ({ status, startDate }) => {
  // An active rental that hasn't started yet is shown as "upcoming".
  const effective =
    status === 'active' && startDate && dayjs(startDate).isAfter(dayjs(), 'day')
      ? 'upcoming'
      : status;

  const style = STYLES[effective] ?? { label: status, className: 'bg-gray-100 text-gray-500' };

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold ${style.className}`}>
      {style.label}
    </span>
  );
};
