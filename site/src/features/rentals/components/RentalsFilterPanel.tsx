import React from 'react';
import { Space, Input, Select } from 'antd';
import { useSelector } from 'react-redux';
import { RentalStatus } from '@common';
import { selectCurrentUser } from '@/store/auth.slice';
import { useGetFleetQuery } from '@/features/fleet/api/cars.api';
import { RentalService } from '../services/rental.service';

const { Option } = Select;

interface RentalsFilterPanelProps {
  searchParams: any;
  onSearch: (value: string) => void;
  onStatusFilter: (value: string) => void;
  onCarFilter: (value: string) => void;
}

export const RentalsFilterPanel: React.FC<RentalsFilterPanelProps> = ({
  searchParams,
  onSearch,
  onStatusFilter,
  onCarFilter,
}) => {
  const user = useSelector(selectCurrentUser);
  const { data: fleet } = useGetFleetQuery(
    { companyId: user?.companyId, limit: 200 },
    { skip: !user?.companyId },
  );
  const cars = fleet?.items ?? [];

  return (
    <div className="bg-white shadow-sm rounded-2xl border border-gray-100 p-4 mb-6">
      <div className="flex justify-between items-center flex-wrap gap-4 px-1">
        <Space size="middle" className="flex-wrap">
          <Input.Search
            placeholder="Пошук (ID, клієнт, авто)"
            onSearch={onSearch}
            defaultValue={searchParams.search as string}
            className="w-72"
            allowClear
          />
          <Select
            placeholder="Фільтр за статусом"
            className="w-48"
            allowClear
            onChange={onStatusFilter}
            defaultValue={searchParams.status as string}
          >
            {Object.values(RentalStatus).map((status) => (
              <Option key={status} value={status}>
                {RentalService.getStatusDisplay(status).label}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="Фільтр за авто"
            className="w-56"
            allowClear
            showSearch
            optionFilterProp="children"
            onChange={(value) => onCarFilter(value ?? '')}
            defaultValue={searchParams.carId as string}
          >
            {cars.map((car) => (
              <Option key={car.id} value={car.id}>
                {car.carBrand?.name} {car.carModel?.name} · {car.licensePlate}
              </Option>
            ))}
          </Select>
        </Space>
      </div>
    </div>
  );
};
