'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '@/store/auth.slice';
import { Card, Col, Row, Statistic, Table, Tag } from 'antd';
import { ArrowUpOutlined, CarOutlined, DollarOutlined, HistoryOutlined } from '@ant-design/icons';

export default function WorkspacePage() {
  const user = useSelector(selectCurrentUser);

  const columns = [
    {
      title: 'Автомобіль',
      dataIndex: 'car',
      key: 'car',
    },
    {
      title: 'Клієнт',
      dataIndex: 'client',
      key: 'client',
    },
    {
      title: 'Статус',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <Tag color={status === 'active' ? 'green' : 'orange'}>
          {status === 'active' ? 'Активно' : 'Очікує'}
        </Tag>
      ),
    },
    {
      title: 'Оплачено',
      dataIndex: 'isPaid',
      key: 'isPaid',
      render: (isPaid: boolean) => (
        <Tag color={isPaid ? 'blue' : 'red'}>
          {isPaid ? 'Так' : 'Ні'}
        </Tag>
      ),
    },
    {
      title: 'Дата завершення',
      dataIndex: 'endDate',
      key: 'endDate',
    },
  ];

  const data = [
    {
      key: '1',
      car: 'BMW X5 (AA 1234 BB)',
      client: 'Олександр Коваленко',
      status: 'active',
      isPaid: true,
      endDate: '28.05.2026',
    },
    {
      key: '2',
      car: 'Audi A6 (BC 5678 CC)',
      client: 'Марія Петренко',
      status: 'waiting',
      isPaid: false,
      endDate: '25.05.2026',
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold text-brand-navy">Вітаємо, {user?.name}!</h1>
        <p className="text-gray-500 mt-2">Огляд активності вашої компанії у Drivefy Workspace</p>
      </div>

      <Row gutter={16}>
        <Col span={8}>
          <Card variant="borderless" className="shadow-sm rounded-[12px]">
            <Statistic
              title="Активні оренди"
              value={12}
              precision={0}
              styles={{ content: { color: '#10B981', fontWeight: 'bold' } }}
              prefix={<HistoryOutlined />}
              suffix={<span className="text-xs ml-2 text-gray-400 font-normal">↑ 3 за тиждень</span>}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card variant="borderless" className="shadow-sm rounded-[12px]">
            <Statistic
              title="Всього авто"
              value={48}
              prefix={<CarOutlined />}
              styles={{ content: { color: '#F97316', fontWeight: 'bold' } }}
              suffix={<span className="text-xs ml-2 text-gray-400 font-normal">3 на ТО</span>}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card variant="borderless" className="shadow-sm rounded-[12px]">
            <Statistic
              title="Дохід (міс.)"
              value={145200}
              prefix={<DollarOutlined />}
              styles={{ content: { color: '#374151', fontWeight: 'bold' } }}
              suffix={<span className="text-xs ml-2 text-green-500 font-normal"><ArrowUpOutlined /> 12%</span>}
            />
          </Card>
        </Col>
      </Row>

      <Card title="Останні бронювання" variant="borderless" className="shadow-sm rounded-[12px]">
        <Table columns={columns} dataSource={data} pagination={false} />
      </Card>
    </div>
  );
}
