'use client';

import React from 'react';
import { Table, Card } from 'antd';
import type { TableProps } from 'antd';
import { PAGE_SIZE_OPTIONS, DEFAULT_PAGE_SIZE } from '@/common/constants/pagination';

interface BaseTableProps<T> extends TableProps<T> {
  total?: number;
  currentPage?: number;
  pageSize?: number;
  hideWrapper?: boolean;
}

export function BaseTable<T extends object>({ 
  total = 0, 
  currentPage = 1, 
  pageSize = DEFAULT_PAGE_SIZE,
  hideWrapper = false,
  pagination: customPagination,
  ...tableProps 
}: BaseTableProps<T>) {
  
  const defaultPagination = {
    current: currentPage,
    pageSize: pageSize,
    total: total,
    showSizeChanger: true,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
  };

  const paginationConfig = customPagination === false 
    ? false 
    : { ...defaultPagination, ...(typeof customPagination === 'object' ? customPagination : {}) };

  const tableComponent = (
    <Table 
      {...tableProps}
      pagination={paginationConfig}
      className={`bg-white ${tableProps.className || ''}`}
    />
  );

  if (hideWrapper) {
    return tableComponent;
  }

  return (
    <div className="shadow-sm rounded-2xl border border-gray-100 overflow-hidden bg-white">
      {tableComponent}
    </div>
  );
}
