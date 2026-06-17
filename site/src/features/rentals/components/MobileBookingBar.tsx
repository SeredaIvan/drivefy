'use client';

import React, { useState } from 'react';
import { BookingCard } from './BookingCard';

interface MobileBookingBarProps {
  carId: string;
  dailyPrice: string | number;
  disabled?: boolean;
  maxDate?: string;
  manualConfirmation?: boolean;
}

export const MobileBookingBar: React.FC<MobileBookingBarProps> = ({
  carId,
  dailyPrice,
  disabled = false,
  maxDate,
  manualConfirmation = false,
}) => {
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  return (
    <>
      {/* Bottom Sticky Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 p-4 pb-safe lg:hidden flex items-center justify-between shadow-[0_-8px_30px_rgb(0,0,0,0.08)]">
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <span
              className={`text-[22px] font-extrabold ${disabled ? 'text-gray-400' : 'text-brand-navy'}`}
            >
              ${parseFloat(dailyPrice.toString()).toFixed(0)}
            </span>
            <span className="text-gray-400 text-sm">/ день</span>
          </div>
          <span
            className={`text-[10px] font-bold uppercase tracking-tight ${disabled ? 'text-orange-500' : 'text-brand-accent'}`}
          >
            {disabled ? 'Наразі недоступно' : 'Вільні дати сьогодні'}
          </span>
        </div>
        <button
          id="mobile-book-trigger"
          onClick={() => setIsSheetOpen(true)}
          className={`${disabled ? 'bg-gray-200 text-gray-500 cursor-not-allowed' : 'bg-brand-accent text-white shadow-lg active:scale-95'} font-bold h-[56px] px-8 rounded-2xl transition-all text-lg`}
        >
          {disabled ? 'Статус' : 'Забронювати'}
        </button>
      </div>

      {/* Bottom Sheet Backdrop */}
      {isSheetOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-[60] animate-in fade-in duration-300 lg:hidden"
          onClick={() => setIsSheetOpen(false)}
        />
      )}

      {/* Bottom Sheet Content */}
      <div
        className={`
        fixed bottom-0 left-0 right-0 z-[61] bg-white rounded-t-[32px] transform transition-transform duration-500 ease-out lg:hidden
        ${isSheetOpen ? 'translate-y-0' : 'translate-y-full'}
      `}
      >
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto my-4" />
        <div className="p-2 pb-10 overflow-y-auto max-h-[85vh]">
          <BookingCard
            carId={carId}
            dailyPrice={dailyPrice}
            className="!shadow-none !border-none"
            disabled={disabled}
            maxDate={maxDate}
            manualConfirmation={manualConfirmation}
          />
        </div>
      </div>
    </>
  );
};
