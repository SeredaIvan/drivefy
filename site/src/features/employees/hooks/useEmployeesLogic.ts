import { useState } from 'react';
import { Form, App } from 'antd';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsOwner } from '@/store/auth.slice';
import { 
  useCreateEmployeeMutation, 
  useUpdateEmployeeMutation, 
  useDeleteEmployeeMutation 
} from '../api/employees.api';
import { useGetCompanyPickupPointsQuery } from '@/services/features/pickup-points.api';
import { EmployeeService } from '../services/employee.service';
import { IEmployee } from '@/common/types/users';
import { IApiError, ICreateEmployeeRequest } from '@/common/types/api';
import { revalidateWorkspace } from '@/services/server/workspace-revalidate';
import { WorkspaceEntityType } from '@/common/types/workspace';
import type { TablePaginationConfig } from 'antd';
import type { SorterResult } from 'antd/es/table/interface';

export const useEmployeesLogic = () => {
  const { message } = App.useApp();
  const router = useRouter();
  const pathname = usePathname();
  const currentSearchParams = useSearchParams();

  const user = useSelector(selectCurrentUser);
  const isOwner = useSelector(selectIsOwner);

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
    sorter: SorterResult<IEmployee> | SorterResult<IEmployee>[]
  ) => {
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    updateUrl({
      page: pagination.current,
      limit: pagination.pageSize,
      sortBy: s.order ? (Array.isArray(s.field) ? s.field.join('.') : (s.field as string)) : undefined,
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
      const apiError = err as IApiError;
      message.error(apiError?.data?.message || 'Помилка при збереженні');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteEmployee(id).unwrap();
      message.success('Працівника видалено');
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      const apiError = err as IApiError;
      message.error(apiError?.data?.message || 'Помилка при видаленні');
    }
  };

  return {
    state: {
      isModalVisible,
      isCreating,
      isUpdating,
      editingEmployee,
      isOwner,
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
    }
  };
};
