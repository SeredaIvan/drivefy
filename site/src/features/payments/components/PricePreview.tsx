'use client';

import React from 'react';
import { useGetPricePreviewQuery } from '../api/payments.api';

interface PricePreviewProps {
  carId: string;
  days: number;
  /** Fallback daily price used to render a skeleton total before the server responds. */
  dailyPrice?: string | number;
  className?: string;
}

/**
 * Server-driven price breakdown. The numbers shown here come from the same
 * PriceCalculatorService the backend charges with, so the preview always
 * matches the final amount.
 */
export const PricePreview: React.FC<PricePreviewProps> = ({ carId, days, className = '' }) => {
  const { data, isFetching, isError } = useGetPricePreviewQuery(
    { carId, days },
    { skip: !carId || !days || days <= 0 },
  );

  const breakdown = data?.data;

  if (!days || days <= 0) {
    return (
      <div
        className={`bg-brand-navy/5 p-4 rounded-2xl text-sm text-gray-400 text-center ${className}`}
      >
        Оберіть дати, щоб побачити вартість
      </div>
    );
  }

  return (
    <div className={`bg-brand-navy/5 p-4 rounded-2xl flex flex-col gap-3 ${className}`}>
      <div className="flex justify-between items-center text-sm font-medium">
        <span className="text-gray-500">
          Оренда за {days} {days === 1 ? 'день' : 'дні'}
        </span>
        <span className="text-brand-navy">
          {isFetching || !breakdown ? '…' : `$${breakdown.subtotal.toFixed(2)}`}
        </span>
      </div>
      <div className="flex justify-between items-center text-sm font-medium text-gray-400 border-b border-brand-navy/10 pb-3">
        <span>Сервісний збір</span>
        <span>{isFetching || !breakdown ? '…' : `$${breakdown.commission.toFixed(2)}`}</span>
      </div>
      <div className="flex justify-between items-center pt-1">
        <span className="text-lg font-bold text-brand-navy">Разом</span>
        <span className="text-[24px] font-extrabold text-brand-accent">
          {isError ? '—' : isFetching || !breakdown ? '…' : `$${breakdown.total.toFixed(2)}`}
        </span>
      </div>
    </div>
  );
};
