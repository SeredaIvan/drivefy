'use client';

import React from 'react';
import {
  Modal,
  Descriptions,
  Tag,
  Button,
  Calendar,
  Space,
  Spin,
  Tooltip,
  Badge,
  Carousel,
  Image,
} from 'antd';
import {
  EditOutlined,
  SafetyCertificateOutlined,
  ToolOutlined,
  LeftOutlined,
  RightOutlined,
} from '@ant-design/icons';
import { ICar } from '@common';
import { DisabledRangeType } from '@common/enums';
import { getFullImageUrl } from '@/common/utils/image.utils';

import { useGetCarDisabledRangesQuery } from '../api/cars.api';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import { CarService } from '../services/car.service';

dayjs.extend(isBetween);

interface CarDetailsModalProps {
  car: ICar | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (car: ICar) => void;
  onInsuranceEdit: (car: ICar) => void;
  onAddMaintenance: (car: ICar) => void;
  isOwner: boolean;
}

const CustomArrow = ({ type, onClick }: { type: 'left' | 'right'; onClick?: () => void }) => (
  <div
    onClick={onClick}
    className={`absolute top-1/2 -translate-y-1/2 z-10 cursor-pointer w-8 h-8 flex items-center justify-center bg-white/80 hover:bg-white text-gray-800 rounded-full shadow-md transition-all ${type === 'left' ? 'left-2' : 'right-2'}`}
  >
    {type === 'left' ? <LeftOutlined /> : <RightOutlined />}
  </div>
);

export const CarDetailsModal: React.FC<CarDetailsModalProps> = ({
  car,
  isOpen,
  onClose,
  onEdit,
  onInsuranceEdit,
  onAddMaintenance,
  isOwner,
}) => {
  const { data: disabledRanges, isLoading } = useGetCarDisabledRangesQuery(car?.id as string, {
    skip: !car?.id || !isOpen,
  });

  if (!car) return null;

  const insuranceStatus = CarService.getInsuranceStatus(car);
  const images = car.images?.length ? car.images : car.imageUrl ? [car.imageUrl] : [];

  const cellRender = (current: dayjs.Dayjs, info: any) => {
    if (info.type === 'date') {
      const isBusy =
        Array.isArray(disabledRanges) &&
        disabledRanges.find((range) => {
          const start = dayjs(range.dateFrom).startOf('day');
          const end = dayjs(range.dateTo).endOf('day');
          return current.isBetween(start, end, 'day', '[]');
        });

      if (isBusy) {
        const isMaintenance = isBusy.type === DisabledRangeType.MAINTENANCE;
        const cellClass = isMaintenance
          ? 'bg-orange-100 text-orange-600 border-orange-200'
          : 'bg-red-100 text-red-600 border-red-200';
        const label = isMaintenance ? 'ТО' : 'Оренда';
        return (
          <Tooltip
            title={`${label} (з ${dayjs(isBusy.dateFrom).format('DD.MM')} до ${dayjs(isBusy.dateTo).format('DD.MM')})`}
          >
            <div
              className={`w-full h-full flex items-center justify-center rounded-sm border ${cellClass}`}
            >
              {current.date()}
            </div>
          </Tooltip>
        );
      }
      if (car.insuranceExpiryDate) {
        const expiryDate = dayjs(car.insuranceExpiryDate).startOf('day');
        if (current.isSame(expiryDate, 'day')) {
          return (
            <Tooltip title={`Закінчення страховки: ${expiryDate.format('DD.MM.YYYY')}`}>
              <div className="w-full h-full bg-blue-50 flex flex-col items-center justify-center rounded-sm text-blue-600 border border-blue-200 relative">
                <span>{current.date()}</span>
                <Badge status="processing" color="blue" className="absolute bottom-1 scale-75" />
              </div>
            </Tooltip>
          );
        }
      }
    }
    return info.originNode;
  };

  return (
    <Modal
      title={
        <span className="text-lg font-bold">
          {car.carBrand?.name} {car.carModel?.name} ({car.year})
        </span>
      }
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={800}
      centered
    >
      <div className="flex flex-col gap-6 pt-4">
        {/* Actions */}
        {isOwner && (
          <Space>
            <Button
              icon={<EditOutlined />}
              onClick={() => {
                onClose();
                onEdit(car);
              }}
            >
              Редагувати
            </Button>
            <Button
              icon={<SafetyCertificateOutlined />}
              onClick={() => {
                onClose();
                onInsuranceEdit(car);
              }}
            >
              Страховка
            </Button>
            <Button
              icon={<ToolOutlined />}
              onClick={() => {
                onClose();
                onAddMaintenance(car);
              }}
            >
              Додати ТО
            </Button>
          </Space>
        )}

        {images.length === 0 ? (
          <div className="w-full rounded-xl overflow-hidden bg-gray-50 border border-gray-200 flex items-center justify-center p-8">
            <Image
              src="/no_image.jpg"
              alt="No image"
              className="w-full h-[300px] object-contain opacity-30"
              preview={false}
            />
          </div>
        ) : (
          <div className="w-full rounded-xl overflow-hidden bg-gray-100 border border-gray-200 relative group">
            <Carousel
              arrows
              prevArrow={<CustomArrow type="left" />}
              nextArrow={<CustomArrow type="right" />}
              dots={{ className: 'custom-carousel-dots' }}
            >
              {images.map((url, idx) => (
                <div
                  key={idx}
                  className="w-full h-[300px] flex items-center justify-center bg-gray-100"
                >
                  <Image
                    src={getFullImageUrl(url)}
                    alt={`${car.carBrand?.name} ${car.carModel?.name} - Photo ${idx + 1}`}
                    className="w-full h-[300px] object-contain"
                    fallback="/no_image.jpg"
                  />
                </div>
              ))}
            </Carousel>
            <style>{`
              .custom-carousel-dots li button { background: rgba(0,0,0,0.4) !important; height: 6px !important; border-radius: 4px; }
              .custom-carousel-dots li.slick-active button { background: #f59e0b !important; }
            `}</style>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Info */}
          <div>
            <Descriptions column={1} size="small" bordered>
              <Descriptions.Item label="Держ. номер">{car.licensePlate}</Descriptions.Item>
              <Descriptions.Item label="Статус">
                <Tag color={CarService.getStatusColor(car.status)}>{car.status.toUpperCase()}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Клас">{car.type?.name}</Descriptions.Item>
              <Descriptions.Item label="Локація">
                <span className="font-semibold">{car.pickupPoint?.city?.name || '—'}</span>
                <br />
                <span className="text-xs text-gray-500">{car.pickupPoint?.address || '—'}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Ціна/день">${car.dailyPrice}</Descriptions.Item>
              <Descriptions.Item label="Пробіг">{car.mileage || 0} км</Descriptions.Item>
              <Descriptions.Item label="Наступне ТО">
                {car.nextMaintenanceMileage ? `${car.nextMaintenanceMileage} км ` : ''}
                {car.nextMaintenanceDate
                  ? `(${dayjs(car.nextMaintenanceDate).format('DD.MM.YYYY')})`
                  : ''}
              </Descriptions.Item>
              <Descriptions.Item label="Страховка">
                <span style={{ color: insuranceStatus.color }}>{insuranceStatus.text}</span>
              </Descriptions.Item>
            </Descriptions>
          </div>

          {/* Calendar */}
          <div className="flex flex-col gap-2">
            <h4 className="font-semibold text-gray-700">Календар доступності</h4>
            <div className="border border-gray-200 rounded-lg p-2 overflow-hidden bg-gray-50">
              {isLoading ? (
                <div className="flex justify-center items-center h-[300px]">
                  <Spin />
                </div>
              ) : (
                <Calendar fullscreen={false} fullCellRender={cellRender} />
              )}
            </div>
            <div className="flex gap-4 mt-2 text-xs text-gray-500 flex-wrap">
              <span className="flex items-center gap-1">
                <div className="w-3 h-3 bg-red-100 border border-red-200 rounded-sm"></div>
                Оренда
              </span>
              <span className="flex items-center gap-1">
                <div className="w-3 h-3 bg-orange-100 border border-orange-200 rounded-sm"></div>
                ТО
              </span>
              {car.insuranceExpiryDate && (
                <span className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-blue-50 border border-blue-200 rounded-sm"></div>
                  Кінець страховки
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
