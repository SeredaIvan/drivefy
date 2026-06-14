'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useSelector } from 'react-redux';
import { useGetRentalByIdQuery } from '@/features/rentals/api/rentals.api';
import { RentalSuccessDetails } from '@/features/payments/components/RentalSuccessDetails';
import { CheckoutModal } from '@/features/payments/components/CheckoutModal';
import { Button } from '@/components/ui/Button';
import { selectIsAuthenticated } from '@/store/auth.slice';

export default function RentalDetailsPage() {
  const params = useParams();
  const id = Number(params?.id);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const { data, isLoading, isError } = useGetRentalByIdQuery(id, {
    skip: !id || Number.isNaN(id) || !isAuthenticated,
  });

  const rental = data?.data;

  // Unpaid reservation (manual-confirmation flow): show confirmation / pay state.
  const renderUnpaidReservation = () => {
    if (!rental) return null;
    const awaitingConfirmation = rental.needsConfirmation && !rental.isConfirmed;

    return (
      <div className="bg-white rounded-[28px] p-8 shadow-xl border border-gray-100 max-w-md w-full flex flex-col gap-5 text-center">
        <h1 className="text-2xl font-extrabold text-brand-navy">Бронювання #{rental.id}</h1>

        <Link 
          href={`/cars/${rental.carId}`} 
          className="text-gray-600 hover:text-brand-accent transition-colors font-medium"
        >
          {rental.car?.carBrand?.name} {rental.car?.carModel?.name}
        </Link>

        {awaitingConfirmation ? (
          <div className="bg-amber-50 border border-amber-100 text-amber-700 rounded-2xl p-4 font-semibold">
            Очікує підтвердження від компанії. Щойно бронь підтвердять, тут зʼявиться кнопка оплати.
          </div>
        ) : (
          <>
            <div className="bg-green-50 border border-green-100 text-green-700 rounded-2xl p-4 font-semibold">
              Бронь підтверджено! Завершіть оплату, щоб отримати QR-код для видачі.
            </div>
            <div className="text-3xl font-extrabold text-brand-navy">
              ${parseFloat(rental.total_amount).toFixed(2)}
            </div>
            <Button
              width="100%"
              height="56px"
              className="text-lg font-bold rounded-2xl"
              onClick={() => setCheckoutOpen(true)}
            >
              Оплатити
            </Button>
          </>
        )}

        <Link href="/account/bookings" className="text-brand-accent font-bold text-sm">
          Мої бронювання
        </Link>

        <CheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
          carId={rental.carId}
          startDate={rental.start_date}
          endDate={rental.end_date}
          rentalId={rental.id}
        />
      </div>
    );
  };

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
      ) : !rental.isPaid ? (
        renderUnpaidReservation()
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
