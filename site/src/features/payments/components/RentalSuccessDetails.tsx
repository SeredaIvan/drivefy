'use client';

import React from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import { IRental } from '@common';

interface RentalSuccessDetailsProps {
  rental: IRental;
  title?: string;
  subtitle?: string;
  /** Shows the green success check icon (used by the post-payment success page). */
  showConfirmation?: boolean;
}

export const RentalSuccessDetails: React.FC<RentalSuccessDetailsProps> = ({
  rental,
  title = 'Бронювання підтверджено!',
  subtitle = 'Покажіть цей QR-код у пункті видачі',
  showConfirmation = true,
}) => {
  const car = rental.car;
  const pickup = car?.pickupPoint;
  const brand = car?.carBrand?.name ?? '';
  const model = car?.carModel?.name ?? '';

  return (
    <div className="bg-white rounded-[28px] p-8 shadow-xl border border-gray-100 flex flex-col items-center gap-6 max-w-md w-full">
      {showConfirmation && (
        <div className="w-16 h-16 rounded-full bg-green-50 text-green-500 flex items-center justify-center">
          <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}

      <div className="text-center">
        <h1 className="text-2xl font-extrabold text-brand-navy">{title}</h1>
        <p className="text-gray-400 mt-1">{subtitle}</p>
      </div>

      {rental.qrCode && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={rental.qrCode}
          alt="QR код бронювання"
          className="w-44 h-44 rounded-2xl border border-gray-100"
        />
      )}

      <div className="w-full flex flex-col gap-3 text-sm">
        <div className="flex justify-between">
          <span className="text-gray-400">Номер бронювання</span>
          <span className="font-bold text-brand-navy">#{rental.id}</span>
        </div>
        {(brand || model) && (
          <div className="flex justify-between">
            <span className="text-gray-400">Транспорт</span>
            <Link
              href={`/cars/${rental.carId}`}
              className="font-bold text-brand-navy hover:text-brand-accent transition-colors underline decoration-dotted underline-offset-4"
            >
              {brand} {model}
            </Link>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-gray-400">Період</span>
          <span className="font-bold text-brand-navy">
            {dayjs(rental.start_date).format('DD.MM.YYYY')} —{' '}
            {dayjs(rental.end_date).format('DD.MM.YYYY')}
          </span>
        </div>
        {pickup && (
          <div className="flex justify-between">
            <span className="text-gray-400">Пункт видачі</span>
            <Link
              href={`/pickup-point/${pickup.id}`}
              className="font-bold text-brand-navy hover:text-brand-accent transition-colors underline decoration-dotted underline-offset-4 text-right"
            >
              {pickup.name}
              {pickup.city?.name ? `, ${pickup.city.name}` : ''}
            </Link>
          </div>
        )}
        <div className="flex justify-between border-t border-gray-100 pt-3">
          <span className="text-gray-400">Сплачено</span>
          <span className="font-extrabold text-brand-accent">${rental.total_amount}</span>
        </div>
      </div>

      <div className="w-full flex flex-col gap-3 mt-2">
        <Link
          href="/account/bookings"
          className="bg-brand-accent text-white font-bold py-3 rounded-2xl text-center"
        >
          Мої бронювання
        </Link>
        <Link href="/" className="text-gray-400 font-medium py-2 text-center">
          На головну
        </Link>
      </div>
    </div>
  );
};
