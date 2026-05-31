'use client';

import React, { useState } from 'react';
import { 
  Button, 
  Space, 
  Modal, 
  Form, 
  Input, 
  Tag, 
  App, 
  Popconfirm,
  Typography,
  Select
} from 'antd';
import { 
  UserAddOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  LockOutlined 
} from '@ant-design/icons';
import { 
  useCreateEmployeeMutation, 
  useUpdateEmployeeMutation, 
  useDeleteEmployeeMutation 
} from '@/services/features/users.api';
import { useSelector } from 'react-redux';
import { selectIsOwner, selectIsAdmin, selectCurrentUser } from '@/store/auth.slice';
import { UserRole } from '@/common/constants/roles';
import { IEmployee } from '@/common/types/users';
import { ICreateEmployeeRequest, IApiError, IPaginatedResponse } from '@/common/types/api';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { revalidateAction } from '@/services/server/revalidate';
import { PAGE_SIZE_OPTIONS, DEFAULT_PAGE_SIZE } from '@/common/constants/pagination';
import { getSortOrder } from '@/common/utils/table.utils';
import type { TablePaginationConfig } from 'antd';
import type { SorterResult } from 'antd/es/table/interface';

import { BaseTable } from '@/components/ui/BaseTable';

const { Title } = Typography;
const { Option } = Select;

interface EmployeesClientProps {
  initialData: IPaginatedResponse<IEmployee>;
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function EmployeesClient({ initialData, searchParams }: EmployeesClientProps) {
  const { message } = App.useApp();
  const router = useRouter();
  const pathname = usePathname();
  const currentSearchParams = useSearchParams();

  const [createEmployee, { isLoading: isCreating }] = useCreateEmployeeMutation();
  const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation();
  const [deleteEmployee] = useDeleteEmployeeMutation();

  const isOwner = useSelector(selectIsOwner);
  const isAdmin = useSelector(selectIsAdmin);
  const currentUser = useSelector(selectCurrentUser);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<IEmployee | null>(null);
  const [form] = Form.useForm<ICreateEmployeeRequest>();

  const triggerRevalidation = async () => {
    // Revalidate the global employees tag
    await revalidateAction('employees');
    
    // Revalidate the company-specific tag if available
    if (currentUser?.companyId) {
      await revalidateAction(`employees-${currentUser.companyId}`);
    }
  };

  const updateUrl = (params: Record<string, string | number | undefined>) => {
    const newParams = new URLSearchParams(currentSearchParams.toString());
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === '') {
        newParams.delete(key);
      } else {
        newParams.set(key, value.toString());
      }
    });
    router.push(`${pathname}?${newParams.toString()}`);
  };

  const handleSearch = (value: string) => {
    updateUrl({ search: value, page: 1 });
  };

  const handleRoleFilter = (value: string) => {
    updateUrl({ role: value || undefined, page: 1 });
  };

  const handleTableChange = (
    pagination: TablePaginationConfig, 
    _filters: any, 
    sorter: SorterResult<IEmployee> | SorterResult<IEmployee>[]
  ) => {
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    
    updateUrl({
      page: pagination.current,
      limit: pagination.pageSize,
      sortBy: s.order ? (s.field as string) : undefined,
      sortOrder: s.order === 'ascend' ? 'ASC' : s.order === 'descend' ? 'DESC' : undefined,
    });
  };

  const showModal = (employee?: IEmployee) => {
    if (employee) {
      setEditingEmployee(employee);
      form.setFieldsValue({
        name: employee.name,
        surname: employee.surname,
        email: employee.email,
        phone: employee.phone,
        role: employee.role,
      });
    } else {
      setEditingEmployee(null);
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingEmployee(null);
    form.resetFields();
  };

  const onFinish = async (values: ICreateEmployeeRequest) => {
    try {
      if (editingEmployee) {
        const updateData = { ...values };
        if (!updateData.password) delete updateData.password;

        await updateEmployee({ 
          id: editingEmployee.id, 
          body: updateData 
        }).unwrap();
        message.success('Дані оновлено');
      } else {
        await createEmployee(values).unwrap();
        message.success('Співробітника додано');
      }
      handleCancel();
      await triggerRevalidation();
      router.refresh(); 
    } catch (err: unknown) {
      const apiError = err as IApiError;
      message.error(apiError?.data?.message || 'Помилка при збереженні');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteEmployee(id).unwrap();
      message.success('Видалено');
      await triggerRevalidation();
      router.refresh(); 
    } catch (err: unknown) {
      message.error('Помилка при видаленні');
    }
  };

  const columns = [
    {
      title: "Ім'я та прізвище",
      key: 'fullname',
      sorter: true,
      dataIndex: 'name',
      sortOrder: getSortOrder(searchParams.sortBy as string, 'name', searchParams.sortOrder),
      render: (_: unknown, record: IEmployee) => `${record.name} ${record.surname}`,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'email', searchParams.sortOrder),
    },
    {
      title: 'Телефон',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Роль',
      dataIndex: 'role',
      key: 'role',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'role', searchParams.sortOrder),
      render: (role: UserRole) => {
        const colors: Record<string, string> = { 
          [UserRole.OWNER]: 'gold', 
          [UserRole.ADMIN]: 'volcano', 
          [UserRole.EMPLOYEE]: 'blue' 
        };
        return <Tag color={colors[role] || 'default'}>{role.toUpperCase()}</Tag>;
      },
    },
    {
      title: 'Дії',
      key: 'actions',
      render: (_: unknown, record: IEmployee) => {
        const canEdit = isOwner || (isAdmin && record.role === UserRole.EMPLOYEE);
        const canDelete = record.id !== currentUser?.id && (isOwner || (isAdmin && record.role === UserRole.EMPLOYEE));

        return (
          <Space size="middle">
            {canEdit && (
              <Button 
                type="text" 
                icon={<EditOutlined />} 
                onClick={() => showModal(record)}
              />
            )}
            {canDelete && (
              <Popconfirm
                title="Ви дійсно хочете видалити?"
                onConfirm={() => handleDelete(record.id)}
                okText="Так"
                cancelText="Ні"
              >
                <Button type="text" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex justify-between items-end flex-wrap gap-4">
        <div>
          <Title level={2}>Команда</Title>
          <p className="text-gray-500">Керуйте доступом співробітників вашої компанії (Оновлено раз на годину)</p>
        </div>
        
        <Space size="middle" className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex-wrap">
          <Input.Search 
            placeholder="Пошук (ім'я, email...)" 
            onSearch={handleSearch} 
            defaultValue={searchParams.search as string}
            style={{ width: 250 }} 
            allowClear
          />
          <Select 
            placeholder="Роль" 
            style={{ width: 150 }} 
            onChange={handleRoleFilter}
            defaultValue={searchParams.role as string}
            allowClear
          >
            <Option value="owner">OWNER</Option>
            <Option value="admin">ADMIN</Option>
            <Option value="employee">EMPLOYEE</Option>
          </Select>
          <Button 
            type="primary" 
            icon={<UserAddOutlined />} 
            onClick={() => showModal()}
          >
            Додати
          </Button>
        </Space>
      </div>

      <BaseTable 
        columns={columns} 
        dataSource={initialData.items} 
        rowKey="id" 
        onChange={handleTableChange}
        total={initialData.total}
        currentPage={Number(searchParams.page) || 1}
        pageSize={Number(searchParams.limit) || DEFAULT_PAGE_SIZE}
      />

      <Modal
        title={editingEmployee ? 'Редагувати учасника' : 'Додати нового учасника'}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={{ role: UserRole.EMPLOYEE }}
          className="mt-4"
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="name" label="Ім'я" rules={[{ required: true, message: "Введіть ім'я" }]}>
              <Input placeholder="Іван" />
            </Form.Item>
            <Form.Item name="surname" label="Прізвище" rules={[{ required: true, message: "Введіть прізвище" }]}>
              <Input placeholder="Іванов" />
            </Form.Item>
          </div>

          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: "Введіть коректний email" }]}>
            <Input placeholder="example@mail.com" />
          </Form.Item>

          <Form.Item name="phone" label="Телефон" rules={[{ required: true, message: "Введіть телефон" }]}>
            <Input placeholder="+380..." />
          </Form.Item>

          {isOwner && (
            <Form.Item name="role" label="Роль" rules={[{ required: true }]}>
              <Select>
                <Option value={UserRole.EMPLOYEE}>Співробітник (Employee)</Option>
                <Option value={UserRole.ADMIN}>Адміністратор (Admin)</Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item
            name="password"
            label={editingEmployee ? "Новий пароль (необов'язково)" : "Пароль"}
            rules={[
              { required: !editingEmployee, message: 'Введіть пароль' },
              { min: 6, message: "Мінімум 6 символів" }
            ]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="••••••••" />
          </Form.Item>

          <Form.Item className="mb-0 flex justify-end gap-2 mt-6">
            <Button onClick={handleCancel}>Скасувати</Button>
            <Button type="primary" htmlType="submit" loading={isCreating || isUpdating} className="ml-2">
              {editingEmployee ? 'Зберегти' : 'Створити'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
