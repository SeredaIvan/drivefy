import React from 'react';
import { Modal, Form, Input, Select, Button } from 'antd';
import { IEmployee, UserRole } from '@common';
import { ICreateEmployeeRequest } from '@common';

const { Option } = Select;

interface EmployeeModalProps {
  visible: boolean;
  editingEmployee: IEmployee | null;
  form: any;
  pickupPoints: any[];
  isLoading: boolean;
  onCancel: () => void;
  onFinish: (values: ICreateEmployeeRequest) => void;
}

export const EmployeeModal: React.FC<EmployeeModalProps> = ({
  visible,
  editingEmployee,
  form,
  pickupPoints,
  isLoading,
  onCancel,
  onFinish,
}) => {
  return (
    <Modal
      title={editingEmployee ? 'Редагувати дані працівника' : 'Додати нового працівника'}
      open={visible}
      onCancel={onCancel}
      footer={null}
      destroyOnHidden
      width={600}
    >
      <Form form={form} layout="vertical" onFinish={onFinish} className="mt-4">
        <div className="grid grid-cols-2 gap-4">
          <Form.Item name="name" label="Ім'я" rules={[{ required: true, message: "Введіть ім'я" }]}>
            <Input placeholder="Іван" />
          </Form.Item>
          <Form.Item
            name="surname"
            label="Прізвище"
            rules={[{ required: true, message: 'Введіть прізвище' }]}
          >
            <Input placeholder="Іванов" />
          </Form.Item>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, type: 'email', message: 'Введіть коректний email' }]}
          >
            <Input placeholder="example@mail.com" disabled={!!editingEmployee} />
          </Form.Item>
          <Form.Item
            name="phone"
            label="Телефон"
            rules={[{ required: true, message: 'Введіть номер телефону' }]}
          >
            <Input placeholder="+380..." />
          </Form.Item>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Form.Item
            name="role"
            label="Роль у системі"
            rules={[{ required: true, message: 'Оберіть роль' }]}
          >
            <Select placeholder="Оберіть роль">
              <Option value={UserRole.ADMIN}>Адміністратор</Option>
              <Option value={UserRole.EMPLOYEE}>Менеджер</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="pickupPointId"
            label="Локація (Точка видачі)"
            rules={[{ required: true, message: 'Оберіть локацію' }]}
          >
            <Select placeholder="Оберіть точку видачі">
              {pickupPoints.map((p) => (
                <Option key={p.id} value={p.id}>
                  {p.name || p.address}
                </Option>
              ))}
            </Select>
          </Form.Item>
        </div>

        {!editingEmployee && (
          <Form.Item
            name="password"
            label="Пароль"
            rules={[{ required: true, message: 'Вкажіть пароль' }]}
          >
            <Input.Password placeholder="••••••••" />
          </Form.Item>
        )}

        <Form.Item className="mb-0 flex justify-end gap-2 mt-6">
          <Button onClick={onCancel}>Скасувати</Button>
          <Button type="primary" htmlType="submit" loading={isLoading} className="ml-2">
            {editingEmployee ? 'Зберегти зміни' : 'Додати працівника'}
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};
