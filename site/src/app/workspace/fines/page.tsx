'use client';

import React, { useMemo, useState } from 'react';
import {
  Typography,
  Input,
  Table,
  Tag,
  Button,
  Modal,
  Form,
  InputNumber,
  App,
  Popconfirm,
} from 'antd';
import { usePermission, Permission } from '@/common/permissions';
import { HistoryOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { formatApiError } from '@common';
import {
  useGetCompanyFinesQuery,
  useUpdateFineMutation,
  useDeleteFineMutation,
  IFineWithRental,
} from '@/features/rentals/api/fines.api';
import { FineHistoryDrawer } from '@/features/rentals/components/FineHistoryDrawer';

const { Title } = Typography;

export default function FinesPage() {
  const { message } = App.useApp();
  // Employees may review fines and their history, but not edit or delete them.
  const canManage = usePermission(Permission.MANAGE_FINES);
  const { data: fines = [], isLoading } = useGetCompanyFinesQuery();
  const [updateFine, { isLoading: updating }] = useUpdateFineMutation();
  const [deleteFine] = useDeleteFineMutation();

  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<IFineWithRental | null>(null);
  const [historyFineId, setHistoryFineId] = useState<number | null>(null);
  const [form] = Form.useForm();

  const filtered = useMemo(() => {
    if (!search.trim()) return fines;
    const q = search.trim().toLowerCase();
    return fines.filter((f) => {
      const car = f.rental?.car;
      const carName = `${car?.carBrand?.name ?? ''} ${car?.carModel?.name ?? ''}`.toLowerCase();
      return (
        String(f.rentalId).includes(q) ||
        f.description.toLowerCase().includes(q) ||
        carName.includes(q)
      );
    });
  }, [fines, search]);

  const openEdit = (fine: IFineWithRental) => {
    setEditing(fine);
    form.setFieldsValue({ description: fine.description, amount: parseFloat(fine.amount) });
  };

  const submitEdit = async (values: { description: string; amount: number }) => {
    if (!editing) return;
    try {
      await updateFine({
        id: editing.id,
        body: { description: values.description, amount: values.amount.toString() },
      }).unwrap();
      message.success('Штраф оновлено');
      setEditing(null);
    } catch (err) {
      message.error(formatApiError(err, 'Помилка при збереженні'));
    }
  };

  const onDelete = async (id: number) => {
    try {
      await deleteFine(id).unwrap();
      message.success('Штраф видалено');
    } catch (err) {
      message.error(formatApiError(err, 'Помилка при видаленні'));
    }
  };

  const columns: ColumnsType<IFineWithRental> = [
    { title: '#', dataIndex: 'id', width: 70 },
    {
      title: 'Оренда',
      dataIndex: 'rentalId',
      render: (rentalId: number) => <Tag>#{rentalId}</Tag>,
    },
    {
      title: 'Авто',
      render: (_, f) => {
        const car = f.rental?.car;
        return car ? `${car.carBrand?.name ?? ''} ${car.carModel?.name ?? ''}`.trim() || '—' : '—';
      },
    },
    {
      title: 'Клієнт',
      render: (_, f) =>
        f.rental?.client ? `${f.rental.client.name} ${f.rental.client.surname}` : '—',
    },
    { title: 'Опис', dataIndex: 'description' },
    {
      title: 'Сума',
      dataIndex: 'amount',
      render: (amount: string) => (
        <span className="font-semibold">${parseFloat(amount).toFixed(2)}</span>
      ),
    },
    {
      title: 'Дії',
      key: 'actions',
      width: 150,
      render: (_, f) => (
        <div className="flex gap-1">
          <Button
            type="text"
            size="small"
            icon={<HistoryOutlined />}
            onClick={() => setHistoryFineId(f.id)}
          />
          {canManage && (
            <>
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                onClick={() => openEdit(f)}
              />
              <Popconfirm
                title="Видалити штраф?"
                onConfirm={() => onDelete(f.id)}
                okText="Так"
                cancelText="Ні"
              >
                <Button type="text" size="small" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <Title level={2}>Штрафи</Title>
          <p className="text-gray-500">Штрафи за орендами вашої компанії. Усі зміни логуються.</p>
        </div>
        <Input.Search
          placeholder="Пошук за орендою, авто або описом"
          allowClear
          className="md:w-80"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="shadow-sm rounded-[12px] border border-gray-100 bg-white overflow-hidden">
        <Table
          rowKey="id"
          loading={isLoading}
          columns={columns}
          dataSource={filtered}
          scroll={{ x: 'max-content' }}
          pagination={{ pageSize: 20, hideOnSinglePage: true }}
        />
      </div>

      <Modal
        title={`Редагувати штраф #${editing?.id ?? ''}`}
        open={!!editing}
        onCancel={() => setEditing(null)}
        onOk={() => form.submit()}
        confirmLoading={updating}
        okText="Зберегти"
        cancelText="Скасувати"
      >
        <Form form={form} layout="vertical" onFinish={submitEdit} className="mt-4">
          <Form.Item
            name="description"
            label="Опис"
            rules={[{ required: true, message: 'Вкажіть опис' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="amount"
            label="Сума"
            rules={[{ required: true, message: 'Вкажіть суму' }]}
          >
            <InputNumber min={0} step={0.01} className="w-full" prefix="$" />
          </Form.Item>
        </Form>
      </Modal>

      <FineHistoryDrawer
        fineId={historyFineId}
        open={historyFineId != null}
        onClose={() => setHistoryFineId(null)}
      />
    </div>
  );
}
