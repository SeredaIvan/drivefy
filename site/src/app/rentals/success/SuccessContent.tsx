'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useDispatch } from 'react-redux';
import { api } from '@/services/api';
import { ApiTagTypes } from '@/services/tags.enum';
import { useGetPaymentByIntentQuery } from '@/features/payments/api/payments.api';
import { useGetRentalByIdQuery } from '@/features/rentals/api/rentals.api';
import { RentalSuccessDetails } from '@/features/payments/components/RentalSuccessDetails';

const Spinner = () => (
  <svg className="animate-spin h-10 w-10 text-brand-accent" viewBox="0 0 24 24" fill="none">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path
      className="opacity-75"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
    />
  </svg>
);

export const SuccessContent: React.FC = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const intentId = searchParams.get('payment_intent');
  const redirectStatus = searchParams.get('redirect_status');

  // Redirect-based methods (e.g. 3DS) return here with redirect_status.
  useEffect(() => {
    if (redirectStatus && redirectStatus !== 'succeeded') {
      router.replace('/rentals/unsuccess');
    }
  }, [redirectStatus, router]);

  // Poll the payment until the webhook has created the rental (rentalId set).
  const { data: paymentData, isError: paymentError } = useGetPaymentByIntentQuery(intentId ?? '', {
    skip: !intentId,
    pollingInterval: 2500,
  });

  const rentalId = paymentData?.data?.rentalId;

  const { data: rentalData } = useGetRentalByIdQuery(rentalId as number, {
    skip: !rentalId,
  });

  // Once the booking is confirmed, refresh this car's disabled ranges so the
  // newly-booked dates are immediately blocked in the calendar for this user too.
  const bookedCarId = rentalData?.data?.car?.id;
  useEffect(() => {
    if (bookedCarId) {
      dispatch(
        api.util.invalidateTags([
          { type: ApiTagTypes.CAR, id: `DISABLED_RANGES_${bookedCarId}` },
        ]),
      );
    }
  }, [bookedCarId, dispatch]);

  if (!intentId) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-gray-500">Не вдалося визначити платіж.</p>
        <Link href="/" className="text-brand-accent font-bold">
          На головну
        </Link>
      </div>
    );
  }

  if (paymentError) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-gray-500">Не вдалося завантажити дані платежу.</p>
        <Link href="/account/bookings" className="text-brand-accent font-bold">
          Мої бронювання
        </Link>
      </div>
    );
  }

  if (!rentalData?.data) {
    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <Spinner />
        <div>
          <p className="text-lg font-bold text-brand-navy">Підтверджуємо оплату…</p>
          <p className="text-gray-400 mt-1">Це займе кілька секунд</p>
        </div>
      </div>
    );
  }

  return <RentalSuccessDetails rental={rentalData.data} />;
};
