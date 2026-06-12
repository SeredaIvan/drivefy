'use client';

import React, { useEffect, useRef } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { useRouter } from 'next/navigation';
import { useSelector } from 'react-redux';
import { getStripe } from '../lib/stripe';
import { CheckoutForm } from './CheckoutForm';
import { useCreatePaymentIntentMutation } from '../api/payments.api';
import { selectIsAuthenticated } from '@/store/auth.slice';

const stripePromise = getStripe();

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  carId: string;
  startDate: string;
  endDate: string;
  pickupPointId?: number;
  /** When set, pays for an existing confirmed reservation instead of a fresh booking. */
  rentalId?: number;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  onClose,
  carId,
  startDate,
  endDate,
  pickupPointId,
  rentalId,
}) => {
  const router = useRouter();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const [createIntent, { data, isLoading, error, reset }] = useCreatePaymentIntentMutation();

  const result = data?.data;

  // Guard so the intent is created exactly once per "open" session. The RTK
  // mutation callbacks (createIntent/reset) are intentionally NOT in the deps —
  // their identity can change between renders and would otherwise re-fire the
  // effect on every render (infinite update loop).
  const requestedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      requestedRef.current = false;
      reset();
      return;
    }
    if (!isAuthenticated || requestedRef.current) return;
    requestedRef.current = true;
    createIntent({ carId, startDate, endDate, pickupPointId, rentalId });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isAuthenticated, carId, startDate, endDate, pickupPointId, rentalId]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-[28px] p-8 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-extrabold text-brand-navy">Оплата оренди</h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 text-xl leading-none"
            aria-label="Закрити"
          >
            ×
          </button>
        </div>

        {!isAuthenticated && (
          <div className="flex flex-col gap-4 text-center">
            <p className="text-gray-600">Щоб забронювати автомобіль, увійдіть в акаунт.</p>
            <button
              onClick={() => router.push('/login')}
              className="bg-brand-accent text-white font-bold py-3 rounded-2xl"
            >
              Увійти
            </button>
          </div>
        )}

        {isAuthenticated && (isLoading || (!result && !error)) && (
          <div className="py-10 text-center text-gray-400">Підготовка оплати…</div>
        )}

        {isAuthenticated && error && (
          <div className="bg-red-50 text-red-600 text-sm font-medium px-4 py-3 rounded-xl">
            Не вдалося розпочати оплату. Можливо, автомобіль уже заброньовано.
          </div>
        )}

        {isAuthenticated && result?.clientSecret && (
          <Elements
            stripe={stripePromise}
            options={{ clientSecret: result.clientSecret, appearance: { theme: 'stripe' } }}
          >
            <CheckoutForm total={result.total} currency={result.currency} onClose={onClose} />
          </Elements>
        )}
      </div>
    </div>
  );
};
