import React from 'react';
import { Modal, Button, Descriptions, Tag, Space, Divider } from 'antd';
import { IRental, RentalStatus } from '@/common/types/rentals';
import { RentalService } from '../services/rental.service';
import dayjs from 'dayjs';

interface RentalDetailsModalProps {
  visible: boolean;
  rental: IRental | null;
  isLoading: boolean;
  onCancel: () => void;
  onAction: (action: 'cancel' | 'complete' | 'approve', id: number) => void;
}

export const RentalDetailsModal: React.FC<RentalDetailsModalProps> = ({
  visible,
  rental,
  isLoading,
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
            <span className="font-medium">{rental.client?.name} {rental.client?.surname}</span>
            <br />
            <span className="text-gray-500">{rental.client?.phone} | {rental.client?.email}</span>
          </Descriptions.Item>

          <Descriptions.Item label="Автомобіль" span={2}>
            <span className="font-medium">{rental.car?.carBrand?.name} {rental.car?.carModel?.name} ({rental.car?.year})</span>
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
            <span className="font-bold text-lg text-brand-navy">${parseFloat(rental.total_amount).toFixed(2)}</span>
          </Descriptions.Item>

          <Descriptions.Item label="Оплата" span={2}>
            {rental.isPaid ? (
              <Tag color="success">Оплачено</Tag>
            ) : (
              <Tag color="warning">Очікує оплати</Tag>
            )}
          </Descriptions.Item>
        </Descriptions>

        <Divider className="my-2" />

        <div className="flex justify-end gap-3">
          <Button onClick={onCancel}>Закрити</Button>
          
          {rental.status === RentalStatus.PENDING && (
            <>
              <Button 
                danger 
                onClick={() => onAction('cancel', rental.id)}
                loading={isLoading}
              >
                Відхилити
              </Button>
              <Button 
                type="primary" 
                onClick={() => onAction('approve', rental.id)}
                loading={isLoading}
              >
                Підтвердити оренду
              </Button>
            </>
          )}

          {rental.status === RentalStatus.ACTIVE && (
            <>
              <Button 
                danger 
                onClick={() => onAction('cancel', rental.id)}
                loading={isLoading}
              >
                Скасувати оренду
              </Button>
              <Button 
                type="primary" 
                className="bg-green-500 hover:bg-green-600"
                onClick={() => onAction('complete', rental.id)}
                loading={isLoading}
              >
                Завершити успішно
              </Button>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};
