'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { useBookingLogic } from '../hooks/useBookingLogic';
import { Button } from '@/components/ui/Button';

import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { useGetCarDisabledRangesQuery } from '@/features/fleet/api/cars.api';
import { useReserveRentalMutation } from '../api/rentals.api';
import { PricePreview } from '@/features/payments/components/PricePreview';
import { CheckoutModal } from '@/features/payments/components/CheckoutModal';
import { selectIsAuthenticated } from '@/store/auth.slice';
import { formatApiError } from '@common';

interface BookingCardProps {
  carId: string;
  dailyPrice: string | number;
  className?: string;
  disabled?: boolean;
  disabledMessage?: string;
  /** Latest selectable date — typically the car's insurance expiry. */
  maxDate?: string;
  /** When true, booking creates a reservation that the company must confirm before payment. */
  manualConfirmation?: boolean;
}

export const BookingCard: React.FC<BookingCardProps> = ({
  carId,
  dailyPrice,
  className = '',
  disabled = false,
  disabledMessage = 'Автомобіль наразі недоступний для бронювання',
  maxDate,
  manualConfirmation = false,
}) => {
  const router = useRouter();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { state, setStartDate, setEndDate } = useBookingLogic(dailyPrice);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [reserved, setReserved] = useState(false);
  const [reserveError, setReserveError] = useState<React.ReactNode>(null);
  const [reserveRental, { isLoading: reserving }] = useReserveRentalMutation();

  const { data: disabledRanges = [] } = useGetCarDisabledRangesQuery(carId, {
    skip: !carId,
  });

  const handleContinue = async () => {
    if (!manualConfirmation) {
      setCheckoutOpen(true);
      return;
    }
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    setReserveError(null);
    try {
      await reserveRental({
        carId,
        start_date: state.startDate,
        end_date: state.endDate,
      }).unwrap();
      setReserved(true);
    } catch (err) {
      setReserveError(formatApiError(err, 'Не вдалося створити бронювання'));
    }
  };

  return (
    <div
      className={`relative bg-white rounded-[32px] p-6 shadow-xl border border-gray-100 flex flex-col gap-6 ${className}`}
    >
      {disabled && (
        <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-[2px] rounded-[32px] flex items-center justify-center p-6 text-center">
          <div className="bg-white shadow-xl border border-gray-100 p-6 rounded-2xl flex flex-col items-center gap-3 animate-in fade-in zoom-in duration-300">
            <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <p className="text-brand-navy font-bold leading-tight">{disabledMessage}</p>
          </div>
        </div>
      )}

      <div className={disabled ? 'pointer-events-none opacity-50' : ''}>
        <div className="flex items-baseline gap-1 border-b border-gray-50 pb-6">
          <span className="text-[32px] font-extrabold text-brand-navy">
            ${parseFloat(dailyPrice.toString()).toFixed(0)}
          </span>
          <span className="text-gray-400 text-lg">/ день</span>
        </div>

        <div className="flex flex-col gap-6 mt-6">
          <DateRangePicker
            startDate={state.startDate}
            endDate={state.endDate}
            onChange={(start, end) => {
              setStartDate(start);
              setEndDate(end);
            }}
            disabledRanges={disabledRanges}
            maxDate={maxDate}
          />

          <PricePreview carId={carId} days={state.days} className="mt-2" />
        </div>

        <div className="flex flex-col gap-3 mt-6">
          {reserved ? (
            <div className="bg-green-50 border border-green-100 text-green-700 rounded-2xl p-4 text-center font-semibold animate-in fade-in">
              Бронювання створено! Очікуйте підтвердження від компанії — після цього ви зможете
              оплатити у розділі «Мої бронювання».
            </div>
          ) : (
            <>
              <Button
                width="100%"
                height="64px"
                className="text-xl font-bold rounded-2xl shadow-lg shadow-brand-accent/20"
                onClick={handleContinue}
                disabled={!state.isValid || disabled || reserving}
              >
                {manualConfirmation ? 'Забронювати' : 'Продовжити'}
              </Button>
              {reserveError && (
                <p className="text-[12px] text-brand-warn text-center font-medium">
                  {reserveError}
                </p>
              )}
              <p className="text-[12px] text-gray-400 text-center font-medium">
                {manualConfirmation
                  ? 'Бронь потребує підтвердження компанією перед оплатою'
                  : 'Безпечна оплата через Stripe'}
              </p>
            </>
          )}
        </div>
      </div>

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        carId={carId}
        startDate={state.startDate}
        endDate={state.endDate}
      />
    </div>
  );
};
