'use client';

import React from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { useGetMyRentalsQuery } from '../api/rentals.api';
import { RentalStatusBadge } from './RentalStatusBadge';
import { selectIsAuthenticated } from '@/store/auth.slice';

export const MyBookingsList: React.FC = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const { data, isLoading } = useGetMyRentalsQuery(undefined, { skip: !isAuthenticated });

  if (!isAuthenticated) {
    return (
      <div className="text-center text-gray-500 py-16">
        Увійдіть, щоб переглянути свої бронювання.{' '}
        <Link href="/login" className="text-brand-accent font-bold">
          Увійти
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="text-center text-gray-400 py-16">Завантаження…</div>;
  }

  const rentals = data?.items ?? [];

  if (rentals.length === 0) {
    return (
      <div className="text-center text-gray-500 py-16">
        У вас ще немає бронювань.{' '}
        <Link href="/rent" className="text-brand-accent font-bold">
          Обрати авто
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {rentals.map((rental) => {
        const car = rental.car;
        const title = `${car?.carBrand?.name ?? ''} ${car?.carModel?.name ?? ''}`.trim();
        return (
          <Link
            key={rental.id}
            href={`/rentals/${rental.id}`}
            className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex items-center gap-4 hover:border-brand-accent/40 hover:shadow-md transition-all"
          >
            {rental.qrCode && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={rental.qrCode}
                alt="QR"
                className="w-16 h-16 rounded-lg border border-gray-100 shrink-0"
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-bold text-brand-navy truncate">
                  {title || `Бронювання #${rental.id}`}
                </span>
                <RentalStatusBadge status={String(rental.status)} startDate={rental.start_date} />
                {rental.needsConfirmation && !rental.isConfirmed && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-600">
                    Очікує підтвердження компанії
                  </span>
                )}
                {rental.needsConfirmation && rental.isConfirmed && !rental.isPaid && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-brand-accent/10 text-brand-accent">
                    Підтверджено — оплатіть
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-400 mt-1">
                {dayjs(rental.start_date).format('DD.MM.YYYY')} —{' '}
                {dayjs(rental.end_date).format('DD.MM.YYYY')} · #{rental.id}
              </p>
            </div>
            <span className="font-extrabold text-brand-accent shrink-0">
              ${rental.total_amount}
            </span>
          </Link>
        );
      })}
    </div>
  );
};
