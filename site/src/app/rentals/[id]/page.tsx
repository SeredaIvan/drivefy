'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { useGetRentalByIdQuery } from '@/features/rentals/api/rentals.api';
import { RentalSuccessDetails } from '@/features/payments/components/RentalSuccessDetails';
import { selectIsAuthenticated } from '@/store/auth.slice';

export default function RentalDetailsPage() {
  const params = useParams();
  const id = Number(params?.id);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const { data, isLoading, isError } = useGetRentalByIdQuery(id, {
    skip: !id || Number.isNaN(id) || !isAuthenticated,
  });

  const rental = data?.data;

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 bg-gray-50">
      {!isAuthenticated ? (
        <div className="text-center text-gray-500">
          Увійдіть, щоб переглянути бронювання.{' '}
          <Link href="/login" className="text-brand-accent font-bold">
            Увійти
          </Link>
        </div>
      ) : isLoading ? (
        <div className="text-gray-400">Завантаження…</div>
      ) : isError || !rental ? (
        <div className="text-center text-gray-500">
          Бронювання не знайдено.{' '}
          <Link href="/account/bookings" className="text-brand-accent font-bold">
            Мої бронювання
          </Link>
        </div>
      ) : (
        <RentalSuccessDetails
          rental={rental}
          title={`Бронювання #${rental.id}`}
          subtitle="Покажіть цей QR-код у пункті видачі"
          showConfirmation={false}
        />
      )}
    </div>
  );
}
