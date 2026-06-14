'use client';

import React from 'react';
import { Table, Card, TablePaginationConfig } from 'antd';
import type { TableProps } from 'antd';
import { PAGE_SIZE_OPTIONS, DEFAULT_PAGE_SIZE } from '@common';
import { TablePaginationPlacement } from 'antd/es/table/interface';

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
  const defaultPagination: TablePaginationConfig = {
    current: currentPage,
    pageSize: pageSize,
    total: total,
    showSizeChanger: true,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
    placement: ['bottomCenter'] as unknown as TablePaginationPlacement[],
  };

  const paginationConfig =
    customPagination === false
      ? undefined
      : { ...defaultPagination, ...(typeof customPagination === 'object' ? customPagination : {}) };

  const tableComponent = (
    <Table
      scroll={{ x: 'max-content' }}
      {...tableProps}
      pagination={paginationConfig}
      className={`bg-transparent ${tableProps.className || ''}`}
    />
  );

  if (hideWrapper) {
    return tableComponent;
  }

  return (
    <div className="shadow-sm rounded-[12px] border border-gray-100 bg-white overflow-hidden">
      {tableComponent}
    </div>
  );
}
