'use client';

import React from 'react';
import dayjs from 'dayjs';
import { useGetMyPaymentsQuery } from '../api/payments.api';

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  success: { label: 'Оплачено', className: 'text-green-600' },
  pending: { label: 'Очікує', className: 'text-amber-600' },
  failure: { label: 'Помилка', className: 'text-red-500' },
  refunded: { label: 'Повернено', className: 'text-gray-500' },
  reversed: { label: 'Скасовано', className: 'text-gray-500' },
};

export const PaymentsHistory: React.FC = () => {
  const { data, isLoading } = useGetMyPaymentsQuery();
  const payments = data?.items ?? [];

  if (isLoading) {
    return <div className="text-gray-400">Завантаження історії…</div>;
  }

  if (payments.length === 0) {
    return (
      <div className="text-gray-500 bg-gray-50 rounded-2xl p-6 text-center">
        Історія платежів порожня.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-400 border-b border-gray-100">
            <th className="px-4 py-3 font-medium">Дата</th>
            <th className="px-4 py-3 font-medium">Опис</th>
            <th className="px-4 py-3 font-medium">Статус</th>
            <th className="px-4 py-3 font-medium text-right">Сума</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((p) => {
            const status = STATUS_LABELS[String(p.status)] ?? {
              label: String(p.status),
              className: 'text-gray-500',
            };
            const date = p.paidAt ?? p.payment_date ?? p.createdAt;
            return (
              <tr key={p.id} className="border-b border-gray-50 last:border-0">
                <td className="px-4 py-3 text-brand-navy">
                  {date ? dayjs(date).format('DD.MM.YYYY') : '—'}
                </td>
                <td className="px-4 py-3 text-gray-500 truncate max-w-[220px]">
                  {p.description ?? 'Оренда автомобіля'}
                </td>
                <td className={`px-4 py-3 font-bold ${status.className}`}>{status.label}</td>
                <td className="px-4 py-3 text-right font-bold text-brand-navy">
                  {p.amount} {p.currency}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
