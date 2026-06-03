import React from 'react';
import { Space, Input, Select } from 'antd';
import { RentalStatus } from '@/common/types/rentals';

const { Option } = Select;

interface RentalsFilterPanelProps {
  searchParams: any;
  onSearch: (value: string) => void;
  onStatusFilter: (value: string) => void;
}

export const RentalsFilterPanel: React.FC<RentalsFilterPanelProps> = ({
  searchParams,
  onSearch,
  onStatusFilter,
}) => {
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
            {Object.values(RentalStatus).map(status => (
              <Option key={status} value={status}>{status}</Option>
            ))}
          </Select>
        </Space>
      </div>
    </div>
  );
};
