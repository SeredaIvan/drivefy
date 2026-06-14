'use client';

import React from 'react';
import { Button, Form, Input, InputNumber, Modal, Space } from 'antd';
import { ToolOutlined } from '@ant-design/icons';
import { ICar } from '@common';

import { WorkspaceDateRangePicker } from '@/components/ui/WorkspaceDateRangePicker';
import { useGetCarDisabledRangesQuery } from '../api/cars.api';
import dayjs from 'dayjs';

interface MaintenanceModalProps {
  car: ICar | null;
  isOpen: boolean;
  onClose: () => void;
  form: any;
  onFinish: (values: any) => void;
  isSubmitting: boolean;
}

export const MaintenanceModal: React.FC<MaintenanceModalProps> = ({
  car,
  isOpen,
  onClose,
  form,
  onFinish,
  isSubmitting,
}) => {
  const { data: disabledRanges = [] } = useGetCarDisabledRangesQuery(car?.id as string, {
    skip: !car?.id || !isOpen,
  });

  return (
    <Modal
      title={
        <Space>
          <ToolOutlined className="text-brand-accent" />
          <span>
            Створити запис ТО: {car?.carBrand?.name} {car?.carModel?.name}
          </span>
        </Space>
      }
      open={isOpen}
      onCancel={onClose}
      footer={null}
      width={450}
      centered
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        className="pt-4"
        initialValues={{ cost: 0 }}
      >
        <div className="bg-brand-accent-two/5 p-5 rounded-2xl border border-brand-accent-two/20 flex flex-col gap-4">
          <Form.Item
            name="dates"
            label="Дати проведення ТО"
            className="m-0"
            rules={[{ required: true, message: 'Оберіть дати ТО' }]}
          >
            <WorkspaceDateRangePicker disabledRanges={disabledRanges} />
          </Form.Item>

          <Form.Item
            name="description"
            label="Опис робіт"
            className="m-0"
            rules={[{ required: true, message: 'Введіть опис робіт' }]}
          >
            <Input.TextArea placeholder="Наприклад: Заміна масла та фільтрів" rows={3} />
          </Form.Item>

          <Form.Item
            name="cost"
            label="Вартість ($)"
            className="m-0"
            rules={[{ required: true, message: 'Вкажіть вартість' }]}
          >
            <InputNumber className="w-full" min={0} step={10} />
          </Form.Item>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button onClick={onClose} size="large">
            Скасувати
          </Button>
          <Button type="primary" htmlType="submit" loading={isSubmitting} size="large">
            Створити запис
          </Button>
        </div>
      </Form>
    </Modal>
  );
};
