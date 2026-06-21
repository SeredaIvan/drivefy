'use client';

import React from 'react';
import { Button, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import dynamic from 'next/dynamic';
import { usePickupPointsLogic } from '../hooks/usePickupPointsLogic';
import { PickupPointsTable } from './PickupPointsTable';
import { PickupPointsFilterPanel } from './PickupPointsFilterPanel';
import { PickupPointModal } from './PickupPointModal';
import { IPaginatedResponse } from '@common';
import { IPickupPoint } from '../api/locations.api';

const PickupPointsMap = dynamic(() => import('@/components/ui/PickupPointsMap'), {
  ssr: false,
  loading: () => (
    <div className="h-[400px] w-full bg-gray-100 animate-pulse rounded-2xl flex items-center justify-center">
      Завантаження карти об'єктів...
    </div>
  ),
});

const { Title } = Typography;

interface PickupPointsManagementProps {
  initialData: IPaginatedResponse<IPickupPoint>;
  searchParams: any;
}

export const PickupPointsManagement: React.FC<PickupPointsManagementProps> = ({
  initialData,
  searchParams,
}) => {
  const { state, forms, handlers } = usePickupPointsLogic();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <Title level={2}>Точки видачі</Title>
          <p className="text-gray-500">Керуйте локаціями, де клієнти можуть забрати авто</p>
        </div>
        {state.canManage && (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="large"
            onClick={() => handlers.showModal()}
          >
            Додати точку
          </Button>
        )}
      </div>

      <PickupPointsMap points={state.mapPoints} />

      <PickupPointsFilterPanel
        searchParams={searchParams}
        sortedCities={state.sortedCities}
        onSearch={handlers.handleSearch}
        onCityFilter={handlers.handleCityFilter}
        onSalonFilter={handlers.handleSalonFilter}
      />

      <PickupPointsTable
        data={initialData.items}
        total={initialData.total}
        searchParams={searchParams}
        canManage={state.canManage}
        onEdit={handlers.showModal}
        onDelete={handlers.handleDelete}
        onChange={handlers.handleTableChange}
      />

      <PickupPointModal
        visible={state.isModalVisible}
        editingPoint={state.editingPoint}
        form={forms.form}
        watchedCityName={state.watchedCityName || ''}
        sortedCities={state.sortedCities}
        isLoading={state.isCreating || state.isUpdating}
        onCancel={handlers.handleCancel}
        onFinish={handlers.onFinish}
        onGeocoderSelect={handlers.handleGeocoderSelect}
        onLocationSelect={handlers.handleLocationSelect}
        onCityChange={(val) => handlers.updateFormCity(val)}
        onAddressChange={(addr) => handlers.syncMapWithAddress(state.watchedCityName, addr)}
      />
    </div>
  );
};
