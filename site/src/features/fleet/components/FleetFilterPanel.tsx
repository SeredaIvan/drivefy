import React from 'react';
import { Space, Input, Select } from 'antd';
import { CarStatus } from '@common';

const { Option } = Select;

interface FleetFilterPanelProps {
  searchParams: any;
  brands: any[];
  cities: any[];
  types: any[];
  fuelTypes: any[];
  transmissions: any[];
  onSearch: (value: string) => void;
  onFilterChange: (key: string, value: any) => void;
}

export const FleetFilterPanel: React.FC<FleetFilterPanelProps> = ({
  searchParams,
  brands,
  cities,
  types,
  fuelTypes,
  transmissions,
  onSearch,
  onFilterChange,
}) => {
  // Helper to get array from searchParams (which might be a string or array depending on Next.js)
  const getArrayValue = (key: string) => {
    const val = searchParams[key];
    if (!val) return undefined;
    return typeof val === 'string'
      ? val.split(',').map(Number)
      : Array.isArray(val)
        ? val.map(Number)
        : [Number(val)];
  };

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
            {Object.values(CarStatus).map((status) => (
              <Option key={status} value={status}>
                {status.toUpperCase()}
              </Option>
            ))}
          </Select>
          <Select
            placeholder="Місто"
            className="w-40"
            allowClear
            showSearch
            optionFilterProp="children"
            onChange={(v) => onFilterChange('cityId', v)}
            defaultValue={searchParams.cityId ? Number(searchParams.cityId) : undefined}
          >
            {cities.map((c) => (
              <Option key={c.id} value={c.id}>
                {c.name}
              </Option>
            ))}
          </Select>
          <Select
            mode="multiple"
            placeholder="Марки"
            className="min-w-40"
            allowClear
            maxTagCount="responsive"
            onChange={(v) => onFilterChange('brandIds', v)}
            defaultValue={getArrayValue('brandIds')}
            optionFilterProp="label"
          >
            {brands.map((b) => (
              <Option key={b.id} value={b.id} label={b.name}>
                <Space>
                  {b.logoUrl && (
                    <img src={b.logoUrl} alt={b.name} className="w-4 h-4 object-contain" />
                  )}
                  <span>{b.name}</span>
                </Space>
              </Option>
            ))}
          </Select>
          <Select
            placeholder="Клас авто"
            className="w-40"
            allowClear
            onChange={(v) => onFilterChange('typeId', v)}
            defaultValue={searchParams.typeId ? Number(searchParams.typeId) : undefined}
          >
            {types.map((t) => (
              <Option key={t.id} value={t.id}>
                {t.name}
              </Option>
            ))}
          </Select>
          <Select
            mode="multiple"
            placeholder="Паливо"
            className="min-w-32"
            allowClear
            maxTagCount="responsive"
            onChange={(v) => onFilterChange('fuelTypeIds', v)}
            defaultValue={getArrayValue('fuelTypeIds')}
          >
            {fuelTypes.map((f) => (
              <Option key={f.id} value={f.id}>
                {f.name}
              </Option>
            ))}
          </Select>
          <Select
            mode="multiple"
            placeholder="Коробки"
            className="min-w-40"
            allowClear
            maxTagCount="responsive"
            onChange={(v) => onFilterChange('transmissionTypeIds', v)}
            defaultValue={getArrayValue('transmissionTypeIds')}
          >
            {transmissions.map((t) => (
              <Option key={t.id} value={t.id}>
                {t.name}
              </Option>
            ))}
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
