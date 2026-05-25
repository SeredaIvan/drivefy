'use client';

import React, { useState } from 'react';
import { 
  Table, 
  Button, 
  Space, 
  Modal, 
  Form, 
  Input, 
  Tag, 
  message, 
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
  useGetCompanyEmployeesQuery, 
  useCreateEmployeeMutation, 
  useUpdateEmployeeMutation, 
  useDeleteEmployeeMutation 
} from '@/services/features/users.api';
import { useSelector } from 'react-redux';
import { selectIsOwner, selectIsAdmin, selectCurrentUser } from '@/store/auth.slice';
import { RoleGuard } from '@/components/RoleGuard';
import { ROLES, UserRole } from '@/common/constants/roles';
import { IEmployee } from '@/common/types/users';
import { ICreateEmployeeRequest } from '@/common/types/api';

const { Title } = Typography;
const { Option } = Select;

export default function EmployeesPage() {
  return (
    <RoleGuard allowedRoles={[...ROLES.MANAGERS]} redirectTo="/workspace">
      <EmployeesContent />
    </RoleGuard>
  );
}

function EmployeesContent() {
  const [queryParams, setQueryParams] = useState({
    page: 1,
    limit: 10,
    search: '',
    role: undefined as string | undefined,
  });

  const { data, isLoading } = useGetCompanyEmployeesQuery(queryParams);
  const employees = data?.items || [];
  const total = data?.total || 0;

  const [createEmployee, { isLoading: isCreating }] = useCreateEmployeeMutation();
  const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation();
  const [deleteEmployee] = useDeleteEmployeeMutation();

  const isOwner = useSelector(selectIsOwner);
  const isAdmin = useSelector(selectIsAdmin);
  const currentUser = useSelector(selectCurrentUser);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<IEmployee | null>(null);
  const [form] = Form.useForm<ICreateEmployeeRequest>();

  const handleSearch = (value: string) => {
    setQueryParams(prev => ({ ...prev, search: value, page: 1 }));
  };

  const handleRoleFilter = (value: string) => {
    setQueryParams(prev => ({ ...prev, role: value || undefined, page: 1 }));
  };

  const handleTableChange = (pagination: { current?: number; pageSize?: number }) => {
    setQueryParams(prev => ({
      ...prev,
      page: pagination.current || 1,
      limit: pagination.pageSize || 10,
    }));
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
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } };
      message.error(error?.data?.message || 'Помилка при збереженні');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteEmployee(id).unwrap();
      message.success('Видалено');
    } catch (err: unknown) {
      message.error('Помилка при видаленні');
    }
  };

  const columns = [
    {
      title: "Ім'я та прізвище",
      key: 'fullname',
      render: (_: unknown, record: IEmployee) => `${record.name} ${record.surname}`,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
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
          <p className="text-gray-500">Керуйте доступом співробітників вашої компанії</p>
        </div>
        
        <Space size="middle" className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex-wrap">
          <Input.Search 
            placeholder="Пошук (ім'я, email...)" 
            onSearch={handleSearch} 
            style={{ width: 250 }} 
            allowClear
          />
          <Select 
            placeholder="Роль" 
            style={{ width: 150 }} 
            onChange={handleRoleFilter}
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

      <Table 
        columns={columns} 
        dataSource={employees} 
        rowKey="id" 
        loading={isLoading}
        onChange={handleTableChange}
        pagination={{
          current: queryParams.page,
          pageSize: queryParams.limit,
          total: total,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '50'],
        }}
        className="shadow-sm rounded-xl overflow-hidden bg-white"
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
          initialValues={{ role: 'employee' }}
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
                <Option value="employee">Співробітник (Employee)</Option>
                <Option value="admin">Адміністратор (Admin)</Option>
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
