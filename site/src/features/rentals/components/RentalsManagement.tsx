'use client';

import React from 'react';
import { Typography } from 'antd';
import { useRentalsLogic } from '../hooks/useRentalsLogic';
import { RentalsTable } from './RentalsTable';
import { RentalsFilterPanel } from './RentalsFilterPanel';
import { RentalDetailsModal } from './RentalDetailsModal';
import { IPaginatedResponse } from "@common";
import { IRental } from "@common";

const { Title } = Typography;

interface RentalsManagementProps {
  initialData: IPaginatedResponse<IRental>;
  searchParams: any;
}

export const RentalsManagement: React.FC<RentalsManagementProps> = ({ initialData, searchParams }) => {
  const {
    state,
    handlers
  } = useRentalsLogic();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <Title level={2}>Оренди</Title>
          <p className="text-gray-500">Керуйте бронюваннями та історією оренд</p>
        </div>
      </div>

      <RentalsFilterPanel
        searchParams={searchParams}
        onSearch={handlers.handleSearch}
        onStatusFilter={handlers.handleStatusFilter}
        onCarFilter={handlers.handleCarFilter}
      />

      <RentalsTable 
        data={initialData.items}
        total={initialData.total}
        searchParams={searchParams}
        onViewDetails={handlers.showDetails}
        onChange={handlers.handleTableChange}
      />

      <RentalDetailsModal 
        visible={state.isModalVisible}
        rental={state.selectedRental}
        isLoading={state.isLoading}
        onCancel={handlers.closeDetails}
        onAction={handlers.handleAction}
      />
    </div>
  );
};
