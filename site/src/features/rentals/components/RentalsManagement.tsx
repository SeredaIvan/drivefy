'use client';

import React, { useEffect, useRef } from 'react';
import { Typography } from 'antd';
import { usePermission, Permission } from '@/common/permissions';
import { useRentalsLogic } from '../hooks/useRentalsLogic';
import { useGetRentalByIdQuery } from '../api/rentals.api';
import { RentalsTable } from './RentalsTable';
import { RentalsFilterPanel } from './RentalsFilterPanel';
import { RentalDetailsModal } from './RentalDetailsModal';
import { IPaginatedResponse } from '@common';
import { IRental } from '@common';

const { Title } = Typography;

interface RentalsManagementProps {
  initialData: IPaginatedResponse<IRental>;
  searchParams: any;
}

export const RentalsManagement: React.FC<RentalsManagementProps> = ({
  initialData,
  searchParams,
}) => {
  const { state, handlers } = useRentalsLogic();
  // Employees may view rentals but not act on them (issue/return is done on the
  // dedicated Handover screen); owners/admins get the full action set here.
  const canManage = usePermission(Permission.MANAGE_RENTALS);

  // Deep-link support: `?rentalId=` (e.g. from the dashboard's recent reviews)
  // fetches that rental and opens the details modal automatically.
  const deepLinkId = searchParams?.rentalId ? Number(searchParams.rentalId) : undefined;
  const { data: deepLinkRental } = useGetRentalByIdQuery(deepLinkId as number, {
    skip: !deepLinkId || Number.isNaN(deepLinkId),
  });
  const openedRef = useRef<number | null>(null);
  useEffect(() => {
    const rental = deepLinkRental?.data;
    if (rental && openedRef.current !== rental.id) {
      openedRef.current = rental.id;
      handlers.showDetails(rental);
    }
  }, [deepLinkRental, handlers]);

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
        canManage={canManage}
        onCancel={handlers.closeDetails}
        onAction={handlers.handleAction}
      />
    </div>
  );
};
