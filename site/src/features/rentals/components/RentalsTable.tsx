import React from 'react';
import { Space, Button, Tag } from 'antd';
import { EyeOutlined } from '@ant-design/icons';
import { IRental, RentalStatus } from '@/common/types/rentals';
import { RentalService } from '../services/rental.service';
import { BaseTable } from '@/components/ui/BaseTable';
import { getSortOrder } from '@/common/utils/table.utils';
import { DEFAULT_PAGE_SIZE } from '@/common/constants/pagination';
import dayjs from 'dayjs';
import type { ColumnsType } from 'antd/es/table/interface';

interface RentalsTableProps {
  data: IRental[];
  total: number;
  searchParams: any;
  onViewDetails: (rental: IRental) => void;
  onChange: (pagination: any, filters: any, sorter: any) => void;
}

export const RentalsTable: React.FC<RentalsTableProps> = ({
  data,
  total,
  searchParams,
  onViewDetails,
  onChange,
}) => {
  const columns: ColumnsType<IRental> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      render: (id) => <span className="font-mono text-gray-500">#{id}</span>,
    },
    {
      title: 'Автомобіль',
      key: 'car',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <span className="font-medium text-brand-navy">
            {record.car?.carBrand?.name} {record.car?.carModel?.name}
          </span>
          <span className="text-xs text-gray-400">{record.car?.licensePlate}</span>
        </Space>
      ),
    },
    {
      title: 'Клієнт',
      key: 'client',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <span className="font-medium">
            {record.client?.name} {record.client?.surname}
          </span>
          <span className="text-xs text-gray-400">{record.client?.phone}</span>
        </Space>
      ),
    },
    {
      title: 'Період',
      key: 'period',
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <span className="text-sm">
            {dayjs(record.start_date).format('DD.MM.YY')} - {dayjs(record.end_date).format('DD.MM.YY')}
          </span>
          <span className="text-xs text-gray-500">
            {RentalService.getDurationSummary(record.start_date, record.end_date)}
          </span>
        </Space>
      ),
    },
    {
      title: 'Сума',
      dataIndex: 'total_amount',
      key: 'total_amount',
      render: (amount) => (
        <span className="font-semibold text-brand-navy">
          ${parseFloat(amount).toFixed(2)}
        </span>
      ),
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (status: RentalStatus) => {
        const display = RentalService.getStatusDisplay(status);
        return <Tag color={display.color}>{display.label}</Tag>;
      },
    },
    {
      title: 'Дії',
      key: 'actions',
      render: (_: unknown, record: IRental) => (
        <Button 
          type="text" 
          icon={<EyeOutlined />} 
          onClick={() => onViewDetails(record)} 
        />
      ),
    },
  ];

  return (
    <BaseTable 
      columns={columns} 
      dataSource={data} 
      rowKey="id" 
      onChange={onChange}
      total={total}
      currentPage={Number(searchParams.page) || 1}
      pageSize={Number(searchParams.limit) || DEFAULT_PAGE_SIZE}
    />
  );
};
