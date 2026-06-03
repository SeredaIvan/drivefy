'use client';

import React from 'react';
import { Button, Typography } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useEmployeesLogic } from '../hooks/useEmployeesLogic';
import { EmployeesTable } from './EmployeesTable';
import { EmployeesFilterPanel } from './EmployeesFilterPanel';
import { EmployeeModal } from './EmployeeModal';
import { IPaginatedResponse } from '@/common/types/api';
import { IEmployee } from '@/common/types/users';

const { Title } = Typography;

interface EmployeesManagementProps {
  initialData: IPaginatedResponse<IEmployee>;
  searchParams: any;
}

export const EmployeesManagement: React.FC<EmployeesManagementProps> = ({ initialData, searchParams }) => {
  const {
    state,
    data,
    forms,
    handlers
  } = useEmployeesLogic();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <Title level={2}>Персонал</Title>
          <p className="text-gray-500">Керуйте командою вашої компанії</p>
        </div>
        {state.isOwner && (
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            size="large" 
            onClick={() => handlers.showModal()}
          >
            Додати працівника
          </Button>
        )}
      </div>

      <EmployeesFilterPanel 
        searchParams={searchParams}
        onSearch={handlers.handleSearch}
        onRoleFilter={handlers.handleRoleFilter}
      />

      <EmployeesTable 
        data={initialData.items}
        total={initialData.total}
        searchParams={searchParams}
        currentUser={state.user}
        onEdit={handlers.showModal}
        onDelete={handlers.handleDelete}
        onChange={handlers.handleTableChange}
      />

      <EmployeeModal 
        visible={state.isModalVisible}
        editingEmployee={state.editingEmployee}
        form={forms.form}
        pickupPoints={data.pickupPoints}
        isLoading={state.isCreating || state.isUpdating}
        onCancel={handlers.handleCancel}
        onFinish={handlers.onFinish}
      />
    </div>
  );
};
