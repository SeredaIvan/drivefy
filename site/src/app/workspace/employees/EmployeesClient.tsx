'use client';

import React from 'react';
import { EmployeesManagement } from '@/features/employees/components/EmployeesManagement';
import { IPaginatedResponse } from '@/common/types/api';
import { IEmployee } from '@/common/types/users';

interface EmployeesClientProps {
  initialData: IPaginatedResponse<IEmployee>;
  searchParams: any;
}

export default function EmployeesClient({ initialData, searchParams }: EmployeesClientProps) {
  return (
    <EmployeesManagement 
      initialData={initialData} 
      searchParams={searchParams} 
    />
  );
}
