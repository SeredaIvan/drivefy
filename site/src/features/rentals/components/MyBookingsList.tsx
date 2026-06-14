'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { useGetMyRentalsQuery } from '../api/rentals.api';
import { RentalStatusBadge } from './RentalStatusBadge';
import { ReviewModal } from './ReviewModal';
import { selectIsAuthenticated, selectCurrentUser } from '@/store/auth.slice';
import { RentalStatus, IReview } from '@common';

interface ReviewTarget {
  rentalId: number;
  carId: string;
  existingReview?: IReview;
}

export const MyBookingsList: React.FC = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);
  const { data, isLoading } = useGetMyRentalsQuery(undefined, { skip: !isAuthenticated });
  const [reviewTarget, setReviewTarget] = useState<ReviewTarget | null>(null);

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
    <>
      <div className="flex flex-col gap-4">
        {rentals.map((rental) => {
          const car = rental.car;
          const title = `${car?.carBrand?.name ?? ''} ${car?.carModel?.name ?? ''}`.trim();
          const isCompleted = rental.status === RentalStatus.COMPLETED;
          const myReview = isCompleted
            ? (rental.reviews as IReview[] | undefined)?.find(
                (r) => r.createdBy === currentUser?.id,
              )
            : undefined;

          return (
            <div
              key={rental.id}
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
              <Link href={`/rentals/${rental.id}`} className="flex-1 min-w-0">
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
              </Link>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-extrabold text-brand-accent">${rental.total_amount}</span>
                {isCompleted && (
                  <button
                    onClick={() =>
                      setReviewTarget({
                        rentalId: rental.id,
                        carId: rental.carId,
                        existingReview: myReview,
                      })
                    }
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-sm font-semibold border-2 transition-all duration-300 ${
                      myReview
                        ? 'text-yellow-500 border-yellow-400 hover:bg-yellow-400 hover:text-white'
                        : 'text-brand-accent border-brand-accent hover:bg-brand-accent hover:text-white'
                    }`}
                    title={myReview ? 'Редагувати відгук' : 'Написати відгук'}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-4 h-4"
                      viewBox="0 0 24 24"
                      fill={myReview ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      strokeWidth={myReview ? 0 : 2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.562.562 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
                      />
                    </svg>
                    {myReview ? `${Number(myReview.rating).toFixed(1)} · Змінити` : 'Відгук'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {reviewTarget && (
        <ReviewModal
          open={!!reviewTarget}
          onClose={() => setReviewTarget(null)}
          rentalId={reviewTarget.rentalId}
          carId={reviewTarget.carId}
          existingReview={reviewTarget.existingReview}
        />
      )}
    </>
  );
};
