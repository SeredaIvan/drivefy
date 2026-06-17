'use client';

import React, { useState } from 'react';
import { Button, Input, Card, Tag, App, Divider, Empty } from 'antd';
import { CameraOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { RentalStatus, formatApiError } from '@common';
import { ContactButton } from '@/components/ui/ContactButton';
import {
  useLazyGetRentalByIdQuery,
  useIssueRentalMutation,
  useReturnRentalMutation,
} from '../api/rentals.api';
import { RentalService } from '../services/rental.service';
import { QrScanner } from './QrScanner';
import { FinesEditor } from './FinesEditor';
import { ExpensesEditor } from './ExpensesEditor';

/** Extracts the rental id from a `drivefy:rental:<id>` QR payload or a bare number. */
function parseRentalId(text: string): number | null {
  const match = text.match(/drivefy:rental:(\d+)/i);
  if (match) return Number(match[1]);
  const bare = text.trim();
  return /^\d+$/.test(bare) ? Number(bare) : null;
}

export const HandoverPanel: React.FC = () => {
  const { message } = App.useApp();
  const [scanning, setScanning] = useState(false);
  const [manualId, setManualId] = useState('');

  const [triggerGet, { data, isFetching, error }] = useLazyGetRentalByIdQuery();
  const [issueRental, { isLoading: issuing }] = useIssueRentalMutation();
  const [returnRental, { isLoading: returning }] = useReturnRentalMutation();

  const rental = data?.data;

  const lookup = (id: number) => {
    triggerGet(id);
  };

  const handleScan = (text: string) => {
    const id = parseRentalId(text);
    setScanning(false);
    if (id == null) {
      message.error('Невірний QR-код');
      return;
    }
    lookup(id);
  };

  const handleManualLookup = () => {
    const id = parseRentalId(manualId);
    if (id == null) {
      message.error('Введіть коректний номер бронювання');
      return;
    }
    lookup(id);
  };

  const doAction = async (action: 'issue' | 'return') => {
    if (!rental) return;
    try {
      if (action === 'issue') {
        await issueRental(rental.id).unwrap();
        message.success('Авто видано клієнту');
      } else {
        await returnRental(rental.id).unwrap();
        message.success('Повернення підтверджено');
      }
      lookup(rental.id);
    } catch (err) {
      message.error(formatApiError(err, 'Не вдалося виконати дію'));
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <Card>
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Button
              type={scanning ? 'default' : 'primary'}
              icon={<CameraOutlined />}
              onClick={() => setScanning((s) => !s)}
            >
              {scanning ? 'Зупинити камеру' : 'Сканувати QR'}
            </Button>
          </div>

          {scanning && <QrScanner onResult={handleScan} />}

          <Divider className="my-1">або</Divider>

          <div className="flex gap-2">
            <Input
              placeholder="Номер бронювання, напр. 42"
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              onPressEnter={handleManualLookup}
            />
            <Button icon={<SearchOutlined />} onClick={handleManualLookup} loading={isFetching}>
              Знайти
            </Button>
          </div>
        </div>
      </Card>

      {error && <Empty description="Бронювання не знайдено" />}

      {rental && (
        <Card
          title={
            <div className="flex items-center justify-between">
              <span>Бронювання #{rental.id}</span>
              <Tag color={RentalService.getStatusDisplay(rental.status).color}>
                {RentalService.getStatusDisplay(rental.status).label}
              </Tag>
            </div>
          }
        >
          <div className="flex flex-col gap-3">
            <div>
              <div className="text-xs uppercase text-gray-400 font-bold">Автомобіль</div>
              <div className="font-medium text-brand-navy">
                {rental.car?.carBrand?.name} {rental.car?.carModel?.name} ({rental.car?.year}) ·{' '}
                {rental.car?.licensePlate}
              </div>
            </div>

            <div>
              <div className="text-xs uppercase text-gray-400 font-bold">Клієнт</div>
              <div className="font-medium text-brand-navy">
                {rental.client?.name} {rental.client?.surname}
              </div>
              {rental.client?.phone && (
                <ContactButton type="phone" value={rental.client.phone} variant="link" />
              )}
            </div>

            <div className="flex gap-6">
              <div>
                <div className="text-xs uppercase text-gray-400 font-bold">Період</div>
                <div className="text-brand-navy">
                  {dayjs(rental.start_date).format('DD.MM.YYYY')} —{' '}
                  {dayjs(rental.end_date).format('DD.MM.YYYY')}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase text-gray-400 font-bold">Сума</div>
                <div className="font-bold text-brand-navy">
                  ${parseFloat(rental.total_amount).toFixed(2)}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              {rental.isPaid ? (
                <Tag color="success">Оплачено</Tag>
              ) : (
                <Tag color="warning">Не оплачено</Tag>
              )}
              {rental.needsConfirmation && (
                <Tag color={rental.isConfirmed ? 'green' : 'orange'}>
                  {rental.isConfirmed ? 'Підтверджено' : 'Очікує підтвердження'}
                </Tag>
              )}
            </div>

            <Divider className="my-1" />

            {/* Status-aware handover action */}
            {rental.status === RentalStatus.AWAITING_PICKUP && (
              <div className="flex flex-col gap-4">
                <ExpensesEditor carId={rental.carId} rentalId={rental.id} />
                <Button
                  type="primary"
                  size="large"
                  loading={issuing}
                  onClick={() => doAction('issue')}
                >
                  Видати авто клієнту
                </Button>
              </div>
            )}

            {rental.status === RentalStatus.ACTIVE && (
              <div className="flex flex-col gap-4">
                <ExpensesEditor carId={rental.carId} rentalId={rental.id} />
                <FinesEditor rentalId={rental.id} />
                <Button
                  type="primary"
                  size="large"
                  className="bg-green-600 hover:!bg-green-700"
                  loading={returning}
                  onClick={() => doAction('return')}
                >
                  Підтвердити повернення
                </Button>
              </div>
            )}

            {rental.status === RentalStatus.PENDING && (
              <p className="text-gray-500">
                {rental.needsConfirmation && !rental.isConfirmed
                  ? 'Бронь ще очікує підтвердження компанією.'
                  : 'Бронь ще не оплачена клієнтом.'}
              </p>
            )}

            {(rental.status === RentalStatus.COMPLETED ||
              rental.status === RentalStatus.CANCELLED) && (
              <p className="text-gray-500">Ця оренда вже завершена або скасована.</p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};
