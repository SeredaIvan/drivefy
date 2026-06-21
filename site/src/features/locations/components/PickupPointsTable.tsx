import React from 'react';
import { Space, Button, Popconfirm, Tag, Tooltip } from 'antd';
import { EditOutlined, DeleteOutlined, HomeOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { IPickupPoint } from '../api/locations.api';
import { BaseTable } from '@/components/ui/BaseTable';
import { getSortOrder } from '@common';
import { DEFAULT_PAGE_SIZE } from '@common';
import { ContactButton } from '@/components/ui/ContactButton';
import type { ColumnsType } from 'antd/es/table/interface';

interface PickupPointsTableProps {
  data: IPickupPoint[];
  total: number;
  searchParams: any;
  /** Owner/admin — may edit or delete locations. */
  canManage: boolean;
  onEdit: (point: IPickupPoint) => void;
  onDelete: (id: number) => void;
  onChange: (pagination: any, filters: any, sorter: any) => void;
}

export const PickupPointsTable: React.FC<PickupPointsTableProps> = ({
  data,
  total,
  searchParams,
  canManage,
  onEdit,
  onDelete,
  onChange,
}) => {
  const columns: ColumnsType<IPickupPoint> = [
    {
      title: 'Назва',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'name', searchParams.sortOrder),
      render: (name: string, record: IPickupPoint) => (
        <Space>
          {record.isSalon ? (
            <Tooltip title="Автосалон">
              <HomeOutlined className="text-orange-500" />
            </Tooltip>
          ) : (
            <Tooltip title="Точка видачі">
              <EnvironmentOutlined className="text-blue-500" />
            </Tooltip>
          )}
          <span className="font-medium">{name}</span>
          {record.isSalon && (
            <Tag color="orange" className="ml-1">
              Салон
            </Tag>
          )}
        </Space>
      ),
    },
    {
      title: 'Місто',
      dataIndex: ['city', 'name'],
      key: 'city',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'cityName', searchParams.sortOrder),
    },
    {
      title: 'Адреса',
      dataIndex: 'address',
      key: 'address',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'address', searchParams.sortOrder),
    },
    {
      title: 'Телефон',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone: string) => <ContactButton type="phone" value={phone} variant="link" />,
    },
    {
      title: 'Дії',
      key: 'actions',
      render: (_: unknown, record: IPickupPoint) => (
        <Space size="middle">
          {canManage ? (
            <>
              <Button type="text" icon={<EditOutlined />} onClick={() => onEdit(record)} />
              <Popconfirm
                title="Ви дійсно хочете видалити цю точку?"
                onConfirm={() => onDelete(record.id)}
                okText="Так"
                cancelText="Ні"
              >
                <Button type="text" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </>
          ) : (
            <span className="text-gray-400 text-xs">Тільки перегляд</span>
          )}
        </Space>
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
