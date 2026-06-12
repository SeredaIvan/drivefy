'use client';

import React, { useState } from 'react';
import { Button, Input, InputNumber, List, Popconfirm, Form, App, Tag } from 'antd';
import { HistoryOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { formatApiError, IFine } from '@common';
import {
  useGetFinesByRentalQuery,
  useCreateFineMutation,
  useUpdateFineMutation,
  useDeleteFineMutation,
} from '../api/fines.api';
import { FineHistoryDrawer } from './FineHistoryDrawer';

interface FinesEditorProps {
  rentalId: number;
}

export const FinesEditor: React.FC<FinesEditorProps> = ({ rentalId }) => {
  const { message } = App.useApp();
  const { data: fines = [], isLoading } = useGetFinesByRentalQuery(rentalId, { skip: !rentalId });
  const [createFine, { isLoading: creating }] = useCreateFineMutation();
  const [updateFine, { isLoading: updating }] = useUpdateFineMutation();
  const [deleteFine] = useDeleteFineMutation();

  const [form] = Form.useForm();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [historyFineId, setHistoryFineId] = useState<number | null>(null);

  const total = fines.reduce((sum, f) => sum + parseFloat(f.amount || '0'), 0);

  const startEdit = (fine: IFine) => {
    setEditingId(fine.id);
    form.setFieldsValue({ description: fine.description, amount: parseFloat(fine.amount) });
  };

  const resetForm = () => {
    setEditingId(null);
    form.resetFields();
  };

  const onFinish = async (values: { description: string; amount: number }) => {
    try {
      const body = { description: values.description, amount: values.amount.toString() };
      if (editingId) {
        await updateFine({ id: editingId, body }).unwrap();
        message.success('Штраф оновлено');
      } else {
        await createFine({ rentalId, ...body }).unwrap();
        message.success('Штраф додано');
      }
      resetForm();
    } catch (err) {
      message.error(formatApiError(err, 'Помилка при збереженні штрафу'));
    }
  };

  const onDelete = async (id: number) => {
    try {
      await deleteFine(id).unwrap();
      message.success('Штраф видалено');
      if (editingId === id) resetForm();
    } catch (err) {
      message.error(formatApiError(err, 'Помилка при видаленні'));
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-brand-navy">Штрафи</span>
        {fines.length > 0 && (
          <Tag color="red">Разом: ${total.toFixed(2)}</Tag>
        )}
      </div>

      <List
        size="small"
        loading={isLoading}
        dataSource={fines}
        locale={{ emptyText: 'Штрафів немає' }}
        renderItem={(fine) => (
          <List.Item
            actions={[
              <Button key="hist" type="text" size="small" icon={<HistoryOutlined />} onClick={() => setHistoryFineId(fine.id)} />,
              <Button key="edit" type="text" size="small" icon={<EditOutlined />} onClick={() => startEdit(fine)} />,
              <Popconfirm key="del" title="Видалити штраф?" onConfirm={() => onDelete(fine.id)} okText="Так" cancelText="Ні">
                <Button type="text" size="small" danger icon={<DeleteOutlined />} />
              </Popconfirm>,
            ]}
          >
            <div className="flex flex-col">
              <span className="text-brand-navy">{fine.description}</span>
              <span className="text-xs text-gray-400">${parseFloat(fine.amount).toFixed(2)}</span>
            </div>
          </List.Item>
        )}
      />

      <Form form={form} layout="vertical" onFinish={onFinish} className="bg-gray-50 p-3 rounded-xl">
        <div className="flex flex-col sm:flex-row gap-2">
          <Form.Item name="description" rules={[{ required: true, message: 'Вкажіть опис' }]} className="m-0 flex-1">
            <Input placeholder="Опис порушення" />
          </Form.Item>
          <Form.Item name="amount" rules={[{ required: true, message: 'Сума' }]} className="m-0 w-full sm:w-32">
            <InputNumber placeholder="Сума" min={0} step={0.01} className="w-full" prefix="$" />
          </Form.Item>
        </div>
        <div className="flex gap-2 mt-2">
          <Button type="primary" htmlType="submit" loading={creating || updating}>
            {editingId ? 'Зберегти' : 'Додати штраф'}
          </Button>
          {editingId && <Button onClick={resetForm}>Скасувати</Button>}
        </div>
      </Form>

      <FineHistoryDrawer fineId={historyFineId} open={historyFineId != null} onClose={() => setHistoryFineId(null)} />
    </div>
  );
};
