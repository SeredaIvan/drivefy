'use client';

import React from 'react';
import {
  useGetPaymentMethodsQuery,
  useDeletePaymentMethodMutation,
  useSetDefaultPaymentMethodMutation,
} from '../api/payments.api';

export const SavedCards: React.FC = () => {
  const { data, isLoading } = useGetPaymentMethodsQuery();
  const [deleteCard, { isLoading: isDeleting }] = useDeletePaymentMethodMutation();
  const [setDefault, { isLoading: isSettingDefault }] = useSetDefaultPaymentMethodMutation();

  const busy = isDeleting || isSettingDefault;
  const cards = data?.items ?? [];

  if (isLoading) {
    return <div className="text-gray-400">Завантаження карток…</div>;
  }

  if (cards.length === 0) {
    return (
      <div className="text-gray-500 bg-gray-50 rounded-2xl p-6 text-center">
        Збережених карток ще немає. Вони з’являться після першої оплати.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {cards.map((card) => (
        <div
          key={card.id}
          className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-4"
        >
          <div className="w-12 h-8 rounded bg-brand-navy/5 flex items-center justify-center text-xs font-bold uppercase text-brand-navy">
            {card.brand}
          </div>
          <div className="flex-1">
            <p className="font-bold text-brand-navy">•••• {card.last4}</p>
            <p className="text-xs text-gray-400">
              до {String(card.expMonth).padStart(2, '0')}/{card.expYear}
            </p>
          </div>
          {card.isDefault ? (
            <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1 rounded-full">
              За замовчуванням
            </span>
          ) : (
            <button
              disabled={busy}
              onClick={() => setDefault(card.id)}
              className="text-xs font-bold text-brand-accent hover:underline disabled:opacity-50"
            >
              Зробити основною
            </button>
          )}
          <button
            disabled={busy}
            onClick={() => deleteCard(card.id)}
            className="text-xs font-bold text-red-500 hover:underline disabled:opacity-50"
          >
            Видалити
          </button>
        </div>
      ))}
    </div>
  );
};
