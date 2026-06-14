'use client';

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export const UnsuccessContent: React.FC = () => {
  const searchParams = useSearchParams();
  const reason = searchParams.get('reason');

  return (
    <div className="bg-white rounded-[28px] p-8 shadow-xl border border-gray-100 flex flex-col items-center gap-6 max-w-md w-full text-center">
      <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
        <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </div>

      <div>
        <h1 className="text-2xl font-extrabold text-brand-navy">Оплату не завершено</h1>
        <p className="text-gray-400 mt-2">
          {reason || 'Платіж не пройшов. Кошти не були списані — спробуйте ще раз.'}
        </p>
      </div>

      <div className="w-full flex flex-col gap-3 mt-2">
        <Link
          href="/rent"
          className="bg-brand-accent text-white font-bold py-3 rounded-2xl text-center"
        >
          Спробувати знову
        </Link>
        <Link href="/account/bookings" className="text-gray-400 font-medium py-2 text-center">
          Мої бронювання
        </Link>
      </div>
    </div>
  );
};
