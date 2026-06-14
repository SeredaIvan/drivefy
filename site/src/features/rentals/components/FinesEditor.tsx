'use client';

import React, { useState } from 'react';
import { Button, InputNumber, Popconfirm, Form, App, Tag } from 'antd';
import { Input } from '@/components/ui/Input';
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
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [errors, setErrors] = useState<{ description?: string; amount?: string }>({});

  const total = fines.reduce((sum, f) => sum + parseFloat(f.amount || '0'), 0);

  const startEdit = (fine: IFine) => {
    setEditingId(fine.id);
    setDescription(fine.description);
    setAmount(parseFloat(fine.amount));
    setErrors({});
  };

  const resetForm = () => {
    setEditingId(null);
    setDescription('');
    setAmount(null);
    setErrors({});
  };

  const validate = () => {
    const next: typeof errors = {};
    if (!description.trim()) next.description = 'Вкажіть опис';
    if (amount == null || amount <= 0) next.amount = 'Вкажіть суму';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      const body = { description: description.trim(), amount: amount!.toString() };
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
        {fines.length > 0 && <Tag color="red">Разом: ${total.toFixed(2)}</Tag>}
      </div>

      {/* Fine list */}
      {isLoading ? (
        <div className="text-sm text-gray-400 py-2">Завантаження…</div>
      ) : fines.length === 0 ? (
        <div className="text-sm text-gray-400 py-2">Штрафів немає</div>
      ) : (
        <div className="flex flex-col divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
          {fines.map((fine) => (
            <div
              key={fine.id}
              className="flex items-center justify-between px-4 py-3 bg-white hover:bg-gray-50 transition-colors"
            >
              <div className="flex flex-col min-w-0">
                <span className="text-sm text-brand-navy truncate">{fine.description}</span>
                <span className="text-xs text-gray-400">${parseFloat(fine.amount).toFixed(2)}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0 ml-2">
                <Button
                  type="text"
                  size="small"
                  icon={<HistoryOutlined />}
                  onClick={() => setHistoryFineId(fine.id)}
                />
                <Button
                  type="text"
                  size="small"
                  icon={<EditOutlined />}
                  onClick={() => startEdit(fine)}
                />
                <Popconfirm
                  title="Видалити штраф?"
                  onConfirm={() => onDelete(fine.id)}
                  okText="Так"
                  cancelText="Ні"
                >
                  <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form */}
      <form onSubmit={onSubmit} className="bg-gray-50 p-3 rounded-xl flex flex-col gap-2">
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="Опис порушення"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={errors.description}
            containerClassName="flex-1"
          />
          <div className="flex flex-col gap-1.5 w-full sm:w-36">
            <InputNumber
              placeholder="Сума"
              min={0}
              step={0.01}
              value={amount}
              onChange={(v) => setAmount(v)}
              className="w-full h-[48px]"
              prefix="$"
            />
            {errors.amount && (
              <span className="text-[12px] font-medium text-brand-warn ml-1">{errors.amount}</span>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button type="primary" htmlType="submit" loading={creating || updating}>
            {editingId ? 'Зберегти' : 'Додати штраф'}
          </Button>
          {editingId && <Button onClick={resetForm}>Скасувати</Button>}
        </div>
      </form>

      <FineHistoryDrawer
        fineId={historyFineId}
        open={historyFineId != null}
        onClose={() => setHistoryFineId(null)}
      />
    </div>
  );
};
