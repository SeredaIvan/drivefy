import React from 'react';
import { Space, Input, Select } from 'antd';
import { UserRole } from "@common";

const { Option } = Select;

interface EmployeesFilterPanelProps {
  searchParams: any;
  onSearch: (value: string) => void;
  onRoleFilter: (value: string) => void;
}

export const EmployeesFilterPanel: React.FC<EmployeesFilterPanelProps> = ({
  searchParams,
  onSearch,
  onRoleFilter,
}) => {
  return (
    <div className="bg-white shadow-sm rounded-2xl border border-gray-100 p-4 mb-6">
      <div className="flex justify-between items-center flex-wrap gap-4 px-1">
        <Space size="middle" className="flex-wrap">
          <Input.Search 
            placeholder="Пошук за іменем або email" 
            onSearch={onSearch}
            defaultValue={searchParams.search as string}
            className="w-72"
            allowClear
          />
          <Select 
            placeholder="Фільтр за роллю" 
            className="w-48"
            allowClear
            onChange={onRoleFilter}
            defaultValue={searchParams.role as string}
          >
            <Option value={UserRole.OWNER}>Власник</Option>
            <Option value={UserRole.ADMIN}>Адміністратор</Option>
            <Option value={UserRole.EMPLOYEE}>Менеджер</Option>
          </Select>
        </Space>
      </div>
    </div>
  );
};
