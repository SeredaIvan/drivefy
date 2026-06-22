import React from 'react';
import { Space, Button, Popconfirm, Tag, Tooltip, Dropdown } from 'antd';
import {
  EditOutlined,
  DeleteOutlined,
  CarOutlined,
  SafetyCertificateOutlined,
  EyeOutlined,
  DollarOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { ICar, CarStatus, ExpenseCategory } from '@common';
import { CarService } from '../services/car.service';
import { BaseTable } from '@/components/ui/BaseTable';
import { getSortOrder } from '@common';
import { DEFAULT_PAGE_SIZE } from '@common';
import type { ColumnsType } from 'antd/es/table/interface';

interface FleetTableProps {
  data: ICar[];
  total: number;
  searchParams: any;
  canManage: boolean;
  onEdit: (car: ICar) => void;
  onDelete: (id: string) => void;
  onInsuranceEdit: (car: ICar) => void;
  onDetails: (car: ICar) => void;
  onAddExpense: (car: ICar, category: ExpenseCategory) => void;
  onChange: (pagination: any, filters: any, sorter: any) => void;
}

export const FleetTable: React.FC<FleetTableProps> = ({
  data,
  total,
  searchParams,
  canManage,
  onEdit,
  onDelete,
  onInsuranceEdit,
  onDetails,
  onAddExpense,
  onChange,
}) => {
  const columns: ColumnsType<ICar> = [
    {
      title: 'Авто',
      key: 'car',
      render: (_, record) => (
        <Space orientation="vertical" size={0}>
          <Space>
            <CarOutlined className="text-gray-400" />
            <span className="font-medium">
              {record.carBrand?.name} {record.carModel?.name}
            </span>
          </Space>
          <div className="flex gap-2 text-[10px] uppercase font-bold text-gray-400">
            <span>{record.licensePlate}</span>
            <span className="text-gray-300">|</span>
            <span>{record.fuelType?.name}</span>
            <span className="text-gray-300">|</span>
            <span>{record.transmissionType?.name}</span>
          </div>
        </Space>
      ),
    },
    {
      title: 'Пробіг',
      dataIndex: 'mileage',
      key: 'mileage',
      render: (m) => (m ? `${m.toLocaleString()} км` : '0 км'),
      sorter: (a, b) => (a.mileage || 0) - (b.mileage || 0),
    },
    {
      title: 'Рік',
      dataIndex: 'year',
      key: 'year',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'year', searchParams.sortOrder),
    },
    {
      title: 'Клас',
      dataIndex: ['type', 'name'],
      key: 'type',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'type.name', searchParams.sortOrder),
    },
    {
      title: 'Ціна/день',
      dataIndex: 'dailyPrice',
      key: 'dailyPrice',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'dailyPrice', searchParams.sortOrder),
      render: (price) => `$${parseFloat(price).toFixed(0)}`,
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (status: CarStatus) => (
        <Tag color={CarService.getStatusColor(status)}>{status.toUpperCase()}</Tag>
      ),
    },
    {
      title: 'Локація',
      key: 'location',
      render: (_, record) => (
        <div className="flex flex-col">
          <span className="font-medium text-brand-navy">
            {record.pickupPoint?.city?.name || '—'}
          </span>
          <span className="text-xs text-gray-400">{record.pickupPoint?.address || '—'}</span>
        </div>
      ),
    },
    {
      title: 'Дії',
      key: 'actions',
      render: (_: unknown, record: ICar) => {
        const insStatus = CarService.getInsuranceStatus(record);

        const tooltipTitle = (
          <div className="flex flex-col gap-2 p-1">
            <span className="text-xs font-medium">{insStatus.text}</span>
            {insStatus.actionRequired && (
              <Button
                type="primary"
                size="small"
                className="text-[10px] h-6 bg-brand-accent border-none hover:bg-brand-accent-two"
                onClick={(e) => {
                  e.stopPropagation();
                  onInsuranceEdit(record);
                }}
              >
                Додати страховку
              </Button>
            )}
          </div>
        );

        return (
          <Space size="middle">
            <Tooltip title={tooltipTitle} color={insStatus.actionRequired ? '#0F1115' : undefined}>
              <div
                className={`flex items-center justify-center cursor-pointer transition-all duration-300 hover:scale-110 active:scale-95 ${insStatus.actionRequired ? 'animate-pulse' : ''}`}
                style={{
                  backgroundColor: insStatus.color,
                  width: '32px',
                  height: '32px',
                  borderRadius: '10px',
                  boxShadow: insStatus.actionRequired
                    ? '0 0 12px rgba(239, 68, 68, 0.4)'
                    : '0 2px 4px rgba(0,0,0,0.1)',
                }}
                onClick={() => onInsuranceEdit(record)}
              >
                <SafetyCertificateOutlined style={{ color: '#fff', fontSize: '18px' }} />
              </div>
            </Tooltip>
            <Button type="text" icon={<EyeOutlined />} onClick={() => onDetails(record)} />
            <Dropdown
              trigger={['click']}
              menu={{
                items: [
                  { key: 'maintenance', icon: <ToolOutlined />, label: 'Витрата за ТО' },
                  {
                    key: 'insurance',
                    icon: <SafetyCertificateOutlined />,
                    label: 'Витрата за страхування',
                  },
                  { key: 'other', icon: <CarOutlined />, label: 'Витрата за авто' },
                ],
                onClick: ({ key }) => onAddExpense(record, key as ExpenseCategory),
              }}
            >
              <Tooltip title="Додати витрату">
                <Button type="text" icon={<DollarOutlined />} />
              </Tooltip>
            </Dropdown>
            {canManage && (
              <>
                <Button type="text" icon={<EditOutlined />} onClick={() => onEdit(record)} />
                <Popconfirm
                  title="Ви дійсно хочете видалити це авто?"
                  onConfirm={() => onDelete(record.id)}
                  okText="Так"
                  cancelText="Ні"
                >
                  <Button type="text" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </>
            )}
          </Space>
        );
      },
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
