'use client';

import React, { useState } from 'react';
import { Button, InputNumber, Popconfirm, App, Tag, Select } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { Input } from '@/components/ui/Input';
import { formatApiError, IExpense, ExpenseCategory } from '@common';
import {
  useGetExpensesByRentalQuery,
  useCreateExpenseMutation,
  useDeleteExpenseMutation,
} from '../api/expenses.api';
import { EXPENSE_CATEGORY_LABELS, EXPENSE_CATEGORY_OPTIONS } from '../services/expense.constants';

interface ExpensesEditorProps {
  carId: string;
  rentalId: number;
  defaultCategory?: ExpenseCategory;
}

/** Inline expenses list + add form, used on the handover panel (fuel etc. per rental). */
export const ExpensesEditor: React.FC<ExpensesEditorProps> = ({
  carId,
  rentalId,
  defaultCategory = ExpenseCategory.FUEL,
}) => {
  const { message } = App.useApp();
  const { data: expenses = [], isLoading } = useGetExpensesByRentalQuery(rentalId, {
    skip: !rentalId,
  });
  const [createExpense, { isLoading: creating }] = useCreateExpenseMutation();
  const [deleteExpense] = useDeleteExpenseMutation();

  const [category, setCategory] = useState<ExpenseCategory>(defaultCategory);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [amountError, setAmountError] = useState('');

  const total = expenses.reduce((sum, e) => sum + parseFloat(e.amount || '0'), 0);

  const resetForm = () => {
    setCategory(defaultCategory);
    setDescription('');
    setAmount(null);
    setAmountError('');
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (amount == null || amount <= 0) {
      setAmountError('Вкажіть суму');
      return;
    }
    setAmountError('');
    try {
      await createExpense({
        carId,
        rentalId,
        category,
        description: description.trim() || undefined,
        amount: amount.toString(),
      }).unwrap();
      message.success('Витрату додано');
      resetForm();
    } catch (err) {
      message.error(formatApiError(err, 'Помилка при збереженні витрати'));
    }
  };

  const onDelete = async (id: number) => {
    try {
      await deleteExpense(id).unwrap();
      message.success('Витрату видалено');
    } catch (err) {
      message.error(formatApiError(err, 'Помилка при видаленні'));
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="font-bold text-brand-navy">Витрати</span>
        {expenses.length > 0 && <Tag color="orange">Разом: ${total.toFixed(2)}</Tag>}
      </div>

      {isLoading ? (
        <div className="text-sm text-gray-400 py-2">Завантаження…</div>
      ) : expenses.length === 0 ? (
        <div className="text-sm text-gray-400 py-2">Витрат немає</div>
      ) : (
        <div className="flex flex-col divide-y divide-gray-100 border border-gray-100 rounded-xl overflow-hidden">
          {expenses.map((expense: IExpense) => (
            <div
              key={expense.id}
              className="flex items-center justify-between px-4 py-3 bg-white hover:bg-gray-50 transition-colors"
            >
              <div className="flex flex-col min-w-0">
                <span className="text-sm text-brand-navy truncate">
                  <Tag className="mr-1">{EXPENSE_CATEGORY_LABELS[expense.category]}</Tag>
                  {expense.description}
                </span>
                <span className="text-xs text-gray-400">
                  ${parseFloat(expense.amount).toFixed(2)}
                </span>
              </div>
              <Popconfirm
                title="Видалити витрату?"
                onConfirm={() => onDelete(expense.id)}
                okText="Так"
                cancelText="Ні"
              >
                <Button type="text" size="small" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={onSubmit} className="bg-gray-50 p-3 rounded-xl flex flex-col gap-2">
        <div className="flex flex-col sm:flex-row gap-2">
          <Select
            value={category}
            onChange={setCategory}
            options={EXPENSE_CATEGORY_OPTIONS}
            className="w-full sm:w-40 h-[48px]"
          />
          <Input
            placeholder="Опис (напр. Заправка)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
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
            {amountError && (
              <span className="text-[12px] font-medium text-brand-warn ml-1">{amountError}</span>
            )}
          </div>
        </div>
        <div>
          <Button type="primary" htmlType="submit" loading={creating}>
            Додати витрату
          </Button>
        </div>
      </form>
    </div>
  );
};
