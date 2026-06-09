'use client';

import React, { useState } from 'react';
import { PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

interface CheckoutFormProps {
  total: number;
  currency: string;
  onClose?: () => void;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({ total, currency, onClose }) => {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setProcessing(true);
    setError(null);

    // `redirect: 'if_required'` keeps card payments in-page; only redirect-based
    // methods (3DS) navigate away via the return_url.
    const { error: stripeError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/rentals/success`,
      },
      redirect: 'if_required',
    });

    if (stripeError) {
      // Incomplete/invalid form fields are recoverable — keep the user in the
      // modal. Real payment failures (declines, etc.) go to the unsuccess page.
      if (stripeError.type === 'validation_error') {
        setError(stripeError.message ?? 'Перевірте дані картки.');
        setProcessing(false);
        return;
      }
      onClose?.();
      router.push(`/rentals/unsuccess?reason=${encodeURIComponent(stripeError.message ?? '')}`);
      return;
    }

    if (paymentIntent && paymentIntent.status === 'succeeded') {
      onClose?.();
      router.push(`/rentals/success?payment_intent=${paymentIntent.id}`);
      return;
    }

    setProcessing(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <PaymentElement options={{ layout: 'tabs' }} />

      {error && (
        <div className="bg-red-50 text-red-600 text-sm font-medium px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      <Button
        type="submit"
        width="100%"
        height="56px"
        className="text-lg font-bold rounded-2xl"
        disabled={!stripe || processing}
      >
        {processing
          ? 'Обробка…'
          : `Сплатити ${total.toFixed(2)} ${currency.toUpperCase()}`}
      </Button>
      <p className="text-[12px] text-gray-400 text-center">
        Тестова оплата · картка 4242 4242 4242 4242
      </p>
    </form>
  );
};
