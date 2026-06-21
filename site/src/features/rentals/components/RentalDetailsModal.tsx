import React from 'react';
import { Modal, Button, Descriptions, Tag, Divider } from 'antd';
import { IRental, RentalStatus } from '@common';
import { RentalService } from '../services/rental.service';
import { ContactButton } from '@/components/ui/ContactButton';
import dayjs from 'dayjs';

type RentalAction = 'cancel' | 'complete' | 'confirm' | 'reject' | 'issue' | 'return';

interface RentalDetailsModalProps {
  visible: boolean;
  rental: IRental | null;
  isLoading: boolean;
  /** Owner/admin — may confirm/reject/issue/return/cancel. Employees view only. */
  canManage: boolean;
  onCancel: () => void;
  onAction: (action: RentalAction, id: number) => void;
}

export const RentalDetailsModal: React.FC<RentalDetailsModalProps> = ({
  visible,
  rental,
  isLoading,
  canManage,
  onCancel,
  onAction,
}) => {
  if (!rental) return null;

  const statusDisplay = RentalService.getStatusDisplay(rental.status);

  return (
    <Modal
      title={
        <div className="flex justify-between items-center pr-8">
          <span>Деталі оренди #{rental.id}</span>
          <Tag color={statusDisplay.color}>{statusDisplay.label}</Tag>
        </div>
      }
      open={visible}
      onCancel={onCancel}
      footer={null}
      width={700}
    >
      <div className="flex flex-col gap-4 mt-4">
        <Descriptions bordered column={2} size="small">
          <Descriptions.Item label="Клієнт" span={2}>
            <span className="font-medium">
              {rental.client?.name} {rental.client?.surname}
            </span>
            <br />
            <span className="text-gray-500">{rental.client?.email}</span>
            {rental.client?.phone && (
              <div className="mt-1">
                <ContactButton type="phone" value={rental.client.phone} variant="link" />
              </div>
            )}
          </Descriptions.Item>

          <Descriptions.Item label="Автомобіль" span={2}>
            <span className="font-medium">
              {rental.car?.carBrand?.name} {rental.car?.carModel?.name} ({rental.car?.year})
            </span>
            <br />
            <span className="text-gray-500">Держ. номер: {rental.car?.licensePlate}</span>
          </Descriptions.Item>

          <Descriptions.Item label="Початок">
            {dayjs(rental.start_date).format('DD.MM.YYYY HH:mm')}
          </Descriptions.Item>

          <Descriptions.Item label="Кінець">
            {dayjs(rental.end_date).format('DD.MM.YYYY HH:mm')}
          </Descriptions.Item>

          <Descriptions.Item label="Тривалість">
            {RentalService.getDurationSummary(rental.start_date, rental.end_date)}
          </Descriptions.Item>

          <Descriptions.Item label="Сума до сплати">
            <span className="font-bold text-lg text-brand-navy">
              ${parseFloat(rental.total_amount).toFixed(2)}
            </span>
          </Descriptions.Item>

          <Descriptions.Item label="Оплата" span={rental.needsConfirmation ? 1 : 2}>
            {rental.isPaid ? (
              <Tag color="success">Оплачено</Tag>
            ) : (
              <Tag color="warning">Очікує оплати</Tag>
            )}
          </Descriptions.Item>

          {rental.needsConfirmation && (
            <Descriptions.Item label="Підтвердження">
              {rental.isConfirmed ? (
                <Tag color="green">Підтверджено</Tag>
              ) : (
                <Tag color="orange">Очікує підтвердження</Tag>
              )}
            </Descriptions.Item>
          )}
        </Descriptions>

        <Divider className="my-2" />

        <div className="flex flex-wrap justify-end gap-3">
          <Button onClick={onCancel}>Закрити</Button>

          {/* Manual-confirmation reservations awaiting company approval */}
          {canManage &&
            rental.needsConfirmation &&
            !rental.isConfirmed &&
            rental.status === RentalStatus.PENDING && (
              <>
                <Button danger onClick={() => onAction('reject', rental.id)} loading={isLoading}>
                  Відхилити бронь
                </Button>
                <Button
                  type="primary"
                  onClick={() => onAction('confirm', rental.id)}
                  loading={isLoading}
                >
                  Підтвердити бронь
                </Button>
              </>
            )}

          {canManage && rental.status === RentalStatus.AWAITING_PICKUP && (
            <>
              <Button danger onClick={() => onAction('cancel', rental.id)} loading={isLoading}>
                Скасувати
              </Button>
              <Button
                type="primary"
                onClick={() => onAction('issue', rental.id)}
                loading={isLoading}
              >
                Видати авто
              </Button>
            </>
          )}

          {canManage && rental.status === RentalStatus.ACTIVE && (
            <>
              <Button danger onClick={() => onAction('cancel', rental.id)} loading={isLoading}>
                Скасувати оренду
              </Button>
              <Button
                type="primary"
                className="bg-green-500 hover:bg-green-600"
                onClick={() => onAction('return', rental.id)}
                loading={isLoading}
              >
                Підтвердити повернення
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};
