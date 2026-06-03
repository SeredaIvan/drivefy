import React from 'react';
import { Space, Input, Select } from 'antd';
import { CarStatus } from '@/common/types/cars';

const { Option } = Select;

interface FleetFilterPanelProps {
  searchParams: any;
  brands: any[];
  types: any[];
  fuelTypes: any[];
  transmissions: any[];
  onSearch: (value: string) => void;
  onFilterChange: (key: string, value: any) => void;
}

export const FleetFilterPanel: React.FC<FleetFilterPanelProps> = ({
  searchParams,
  brands,
  types,
  fuelTypes,
  transmissions,
  onSearch,
  onFilterChange,
}) => {
  return (
    <div className="bg-white shadow-sm rounded-2xl border border-gray-100 p-4 mb-6">
      <div className="flex justify-between items-center flex-wrap gap-4 px-1">
        <Space size="middle" className="flex-wrap">
          <Input.Search 
            placeholder="Пошук (номер, марка, модель)" 
            onSearch={onSearch}
            defaultValue={searchParams.search as string}
            className="w-64"
            allowClear
          />
          <Select 
            placeholder="Статус" 
            className="w-32"
            allowClear
            onChange={(v) => onFilterChange('status', v)}
            defaultValue={searchParams.status as string}
          >
            {Object.values(CarStatus).map(status => (
              <Option key={status} value={status}>{status.toUpperCase()}</Option>
            ))}
          </Select>
          <Select 
            placeholder="Марка" 
            className="w-40"
            allowClear
            onChange={(v) => onFilterChange('brandId', v)}
            defaultValue={searchParams.brandId ? Number(searchParams.brandId) : undefined}
          >
            {brands.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}
          </Select>
          <Select 
            placeholder="Клас авто" 
            className="w-40"
            allowClear
            onChange={(v) => onFilterChange('typeId', v)}
            defaultValue={searchParams.typeId ? Number(searchParams.typeId) : undefined}
          >
            {types.map(t => <Option key={t.id} value={t.id}>{t.name}</Option>)}
          </Select>
          <Select 
            placeholder="Паливо" 
            className="w-32"
            allowClear
            onChange={(v) => onFilterChange('fuelTypeId', v)}
            defaultValue={searchParams.fuelTypeId ? Number(searchParams.fuelTypeId) : undefined}
          >
            {fuelTypes.map(f => <Option key={f.id} value={f.id}>{f.name}</Option>)}
          </Select>
          <Select 
            placeholder="Коробка" 
            className="w-40"
            allowClear
            onChange={(v) => onFilterChange('transmissionTypeId', v)}
            defaultValue={searchParams.transmissionTypeId ? Number(searchParams.transmissionTypeId) : undefined}
          >
            {transmissions.map(t => <Option key={t.id} value={t.id}>{t.name}</Option>)}
          </Select>
          <Select 
            placeholder="Сортування за популярністю" 
            className="w-60"
            allowClear
            onChange={(v) => onFilterChange('popularSort', v)}
            defaultValue={searchParams.popularSort as string}
          >
            <Option value="viewsCount">За кількістю переглядів</Option>
            <Option value="ordersCount">За кількістю оренд</Option>
          </Select>
        </Space>
      </div>
    </div>
  );
};
