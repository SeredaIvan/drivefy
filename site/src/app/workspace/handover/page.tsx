'use client';

import React from 'react';
import { Typography } from 'antd';
import { HandoverPanel } from '@/features/rentals/components/HandoverPanel';

const { Title } = Typography;

export default function HandoverPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <Title level={2}>Видача / Повернення</Title>
        <p className="text-gray-500">
          Відскануйте QR-код клієнта або знайдіть бронювання за номером, щоб видати чи прийняти
          авто.
        </p>
      </div>
      <HandoverPanel />
    </div>
  );
}
