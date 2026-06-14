import React from 'react';
import { Space, Input, Select } from 'antd';

const { Option } = Select;

interface PickupPointsFilterPanelProps {
  searchParams: any;
  sortedCities: any[];
  onSearch: (value: string) => void;
  onCityFilter: (value: string) => void;
  onSalonFilter: (value: string) => void;
}

export const PickupPointsFilterPanel: React.FC<PickupPointsFilterPanelProps> = ({
  searchParams,
  sortedCities,
  onSearch,
  onCityFilter,
  onSalonFilter,
}) => {
  return (
    <div className="bg-white shadow-sm rounded-2xl border border-gray-100 p-4 mb-6">
      <div className="flex justify-between items-center flex-wrap gap-4 px-1">
        <Space size="middle" className="flex-wrap">
          <Input.Search
            placeholder="Пошук за назвою або адресою"
            onSearch={onSearch}
            defaultValue={searchParams.search as string}
            className="w-64"
            allowClear
          />
          <Select
            showSearch
            placeholder="Фільтр за містом"
            className="w-48"
            allowClear
            onChange={onCityFilter}
            defaultValue={searchParams.city as string}
            options={sortedCities.map((c) => ({ label: c.ua, value: c.ua }))}
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
          />
          <Select
            placeholder="Тип локації"
            className="w-40"
            allowClear
            onChange={onSalonFilter}
            defaultValue={
              searchParams.isSalon === 'true'
                ? 'salon'
                : searchParams.isSalon === 'false'
                  ? 'point'
                  : undefined
            }
          >
            <Option value="salon">Автосалони</Option>
            <Option value="point">Точки видачі</Option>
          </Select>
        </Space>
      </div>
    </div>
  );
};
