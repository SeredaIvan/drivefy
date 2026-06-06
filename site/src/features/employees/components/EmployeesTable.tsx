import React from 'react';
import { Space, Button, Popconfirm, Tag, Tooltip } from 'antd';
import { 
  EditOutlined, 
  DeleteOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { IEmployee } from '@/common/types/users';
import { EmployeeService } from '../services/employee.service';
import { BaseTable } from '@/components/ui/BaseTable';
import { getSortOrder } from '@/common/utils/table.utils';
import { DEFAULT_PAGE_SIZE } from '@/common/constants/pagination';
import { ContactButton } from '@/components/ui/ContactButton';
import type { ColumnsType } from 'antd/es/table/interface';

interface EmployeesTableProps {
  data: IEmployee[];
  total: number;
  searchParams: any;
  currentUser: any;
  onEdit: (employee: IEmployee) => void;
  onDelete: (id: number) => void;
  onChange: (pagination: any, filters: any, sorter: any) => void;
}

export const EmployeesTable: React.FC<EmployeesTableProps> = ({
  data,
  total,
  searchParams,
  currentUser,
  onEdit,
  onDelete,
  onChange,
}) => {
  const columns: ColumnsType<IEmployee> = [
    {
      title: 'Працівник',
      key: 'user',
      render: (_, record) => (
        <Space>
          <div className="w-8 h-8 rounded-full bg-brand-light-gray flex items-center justify-center text-brand-navy">
            <UserOutlined />
          </div>
          <div className="flex flex-col">
            <span className="font-medium text-brand-navy">
              {record.name} {record.surname}
            </span>
            <span className="text-xs text-gray-400">{record.email}</span>
          </div>
        </Space>
      ),
    },
    {
      title: 'Роль',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => {
        const display = EmployeeService.getRoleDisplay(role);
        return <Tag color={display.color}>{display.label}</Tag>;
      },
    },
    {
      title: 'Локація (Точка видачі)',
      dataIndex: 'salonId',
      key: 'salonId',
      render: (salonId) => salonId ? `Локація #${salonId}` : 'Всі локації',
    },
    {
      title: 'Телефон',
      dataIndex: 'phone',
      key: 'phone',
      render: (phone: string) => phone ? (
        <ContactButton type="phone" value={phone} variant="link" />
      ) : '-',
    },
    {
      title: 'Дії',
      key: 'actions',
      render: (_: unknown, record: IEmployee) => {
        const canManage = EmployeeService.canManage(currentUser?.role, record.role || '');
        
        return (
          <Space size="middle">
            {canManage ? (
              <>
                <Button type="text" icon={<EditOutlined />} onClick={() => onEdit(record)} />
                <Popconfirm
                  title="Ви дійсно хочете видалити цього працівника?"
                  onConfirm={() => onDelete(record.id)}
                  okText="Так"
                  cancelText="Ні"
                  disabled={record.id === currentUser?.id}
                >
                  <Button 
                    type="text" 
                    danger 
                    icon={<DeleteOutlined />} 
                    disabled={record.id === currentUser?.id}
                  />
                </Popconfirm>
              </>
            ) : (
              <span className="text-gray-400 text-xs italic">Тільки перегляд</span>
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
