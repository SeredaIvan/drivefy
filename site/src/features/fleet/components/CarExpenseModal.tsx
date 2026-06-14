'use client';

import React, { useEffect, useState } from 'react';
import { Modal, InputNumber, Input, Select, Button, App } from 'antd';
import { ICar, ExpenseCategory, formatApiError } from '@common';
import { useCreateExpenseMutation } from '@/features/rentals/api/expenses.api';
import {
  EXPENSE_CATEGORY_LABELS,
  EXPENSE_CATEGORY_OPTIONS,
} from '@/features/rentals/services/expense.constants';

interface CarExpenseModalProps {
  car: ICar | null;
  category: ExpenseCategory;
  open: boolean;
  onClose: () => void;
}

export const CarExpenseModal: React.FC<CarExpenseModalProps> = ({
  car,
  category,
  open,
  onClose,
}) => {
  const { message } = App.useApp();
  const [createExpense, { isLoading }] = useCreateExpenseMutation();

  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>(category);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [amountError, setAmountError] = useState('');

  useEffect(() => {
    if (open) {
      setSelectedCategory(category);
      setDescription('');
      setAmount(null);
      setAmountError('');
    }
  }, [open, category]);

  const handleSubmit = async () => {
    if (!car) return;
    if (amount == null || amount <= 0) {
      setAmountError('Вкажіть суму');
      return;
    }
    setAmountError('');
    try {
      await createExpense({
        carId: car.id,
        category: selectedCategory,
        description: description.trim() || undefined,
        amount: amount.toString(),
      }).unwrap();
      message.success('Витрату додано');
      onClose();
    } catch (err) {
      message.error(formatApiError(err, 'Помилка при збереженні витрати'));
    }
  };

  return (
    <Modal
      title={
        <span>
          Витрата: {EXPENSE_CATEGORY_LABELS[category]}
          {car ? ` — ${car.carBrand?.name ?? ''} ${car.carModel?.name ?? ''}` : ''}
        </span>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width={420}
      centered
      destroyOnHidden
    >
      <div className="flex flex-col gap-4 pt-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-brand-navy">Категорія</span>
          <Select
            value={selectedCategory}
            onChange={setSelectedCategory}
            options={EXPENSE_CATEGORY_OPTIONS}
            className="w-full"
            size="large"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-brand-navy">Опис</span>
          <Input
            placeholder="Напр. Заміна масла"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            size="large"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-brand-navy">Сума ($)</span>
          <InputNumber
            placeholder="300"
            min={0}
            step={0.01}
            value={amount}
            onChange={(v) => setAmount(v)}
            className="w-full"
            size="large"
            prefix="$"
          />
          {amountError && (
            <span className="text-[12px] font-medium text-brand-warn">{amountError}</span>
          )}
        </div>

        <div className="flex justify-end gap-3 mt-2">
          <Button onClick={onClose} size="large">
            Скасувати
          </Button>
          <Button type="primary" onClick={handleSubmit} loading={isLoading} size="large">
            Додати витрату
          </Button>
        </div>
      </div>
    </Modal>
  );
};
