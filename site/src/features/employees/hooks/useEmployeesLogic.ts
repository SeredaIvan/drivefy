import { useState } from 'react';
import { Form, App } from 'antd';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '@/store/auth.slice';
import { usePermission, Permission } from '@/common/permissions';
import {
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
} from '../api/employees.api';
import { useGetCompanyPickupPointsQuery } from '@/services/features/pickup-points.api';
import { EmployeeService } from '../services/employee.service';
import { IEmployee, formatApiError, ICreateEmployeeRequest } from '@common';
import { revalidateWorkspace } from '@/services/server/workspace-revalidate';
import { WorkspaceEntityType } from '@common';
import type { TablePaginationConfig } from 'antd';
import type { SorterResult } from 'antd/es/table/interface';

export const useEmployeesLogic = () => {
  const { message } = App.useApp();
  const router = useRouter();
  const pathname = usePathname();
  const currentSearchParams = useSearchParams();

  const user = useSelector(selectCurrentUser);
  // Owner + admin may manage staff (the backend further restricts admins from
  // editing other admins/owners and from creating admins).
  const canManage = usePermission(Permission.MANAGE_EMPLOYEES);

  const [createEmployee, { isLoading: isCreating }] = useCreateEmployeeMutation();
  const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation();
  const [deleteEmployee] = useDeleteEmployeeMutation();

  const { data: pickupPointsData } = useGetCompanyPickupPointsQuery({ limit: 100 });
  const pickupPoints = pickupPointsData?.items || [];

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<IEmployee | null>(null);
  const [form] = Form.useForm();

  const triggerRevalidation = async () => {
    await revalidateWorkspace(WorkspaceEntityType.EMPLOYEE);
  };

  const updateUrl = (params: Record<string, string | number | boolean | undefined>) => {
    const newParams = new URLSearchParams(currentSearchParams.toString());
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === '') {
        newParams.delete(key);
      } else {
        newParams.set(key, value.toString());
      }
    });
    router.push(`${pathname}?${newParams.toString()}`);
  };

  const handleTableChange = (
    pagination: TablePaginationConfig,
    _filters: any,
    sorter: SorterResult<IEmployee> | SorterResult<IEmployee>[],
  ) => {
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    updateUrl({
      page: pagination.current,
      limit: pagination.pageSize,
      sortBy: s.order
        ? Array.isArray(s.field)
          ? s.field.join('.')
          : (s.field as string)
        : undefined,
      sortOrder: s.order === 'ascend' ? 'ASC' : s.order === 'descend' ? 'DESC' : undefined,
    });
  };

  const handleSearch = (value: string) => updateUrl({ search: value, page: 1 });
  const handleRoleFilter = (value: string) => updateUrl({ role: value || undefined, page: 1 });

  const showModal = (employee?: IEmployee) => {
    if (employee) {
      setEditingEmployee(employee);
      form.setFieldsValue(EmployeeService.formatEmployeeForForm(employee));
    } else {
      setEditingEmployee(null);
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingEmployee(null);
    form.resetFields();
  };

  const onFinish = async (values: ICreateEmployeeRequest) => {
    try {
      if (editingEmployee) {
        await updateEmployee({ id: editingEmployee.id, body: values }).unwrap();
        message.success('Дані працівника оновлено');
      } else {
        await createEmployee(values).unwrap();
        message.success('Працівника додано до компанії');
      }
      handleCancel();
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      message.error(formatApiError(err, 'Помилка при збереженні'));
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteEmployee(id).unwrap();
      message.success('Працівника видалено');
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      message.error(formatApiError(err, 'Помилка при видаленні'));
    }
  };

  return {
    state: {
      isModalVisible,
      isCreating,
      isUpdating,
      editingEmployee,
      canManage,
      user,
    },
    data: {
      pickupPoints,
    },
    forms: { form },
    handlers: {
      showModal,
      handleCancel,
      onFinish,
      handleDelete,
      handleSearch,
      handleRoleFilter,
      handleTableChange,
    },
  };
};
