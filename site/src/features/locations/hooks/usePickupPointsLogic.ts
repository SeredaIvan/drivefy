import { useState, useMemo } from 'react';
import { Form, App } from 'antd';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { usePermission, Permission } from '@/common/permissions';
import {
  useCreatePickupPointMutation,
  useUpdatePickupPointMutation,
  useDeletePickupPointMutation,
  useGetCompanyPickupPointsForMapQuery,
  useGetCitiesQuery,
  IPickupPoint,
  ICreatePickupPointRequest,
} from '../api/locations.api';
import { revalidateWorkspace } from '@/services/server/workspace-revalidate';
import { WorkspaceEntityType, formatApiError } from '@common';
import debounce from 'lodash.debounce';
import { geocodingService, GeocodingResult } from '@/services/geocodingService/geocoding.service';
import { UkraineCitiesService } from '@/services/ukraine-cities.service';
import type { TablePaginationConfig } from 'antd';
import type { SorterResult } from 'antd/es/table/interface';

export const usePickupPointsLogic = () => {
  const { message } = App.useApp();
  const router = useRouter();
  const pathname = usePathname();
  const currentSearchParams = useSearchParams();

  // Owner + admin may manage locations; employees get read-only access.
  const canManage = usePermission(Permission.MANAGE_LOCATIONS);

  const [createPoint, { isLoading: isCreating }] = useCreatePickupPointMutation();
  const [updatePoint, { isLoading: isUpdating }] = useUpdatePickupPointMutation();
  const [deletePoint] = useDeletePickupPointMutation();

  const { data: mapData } = useGetCompanyPickupPointsForMapQuery();
  const mapPoints = mapData?.items || [];

  const { data: dbCitiesData } = useGetCitiesQuery();
  const dbCities = dbCitiesData?.items || [];

  const sortedCities = useMemo(() => UkraineCitiesService.getSortedCities(), []);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingPoint, setEditingPoint] = useState<IPickupPoint | null>(null);
  const [form] = Form.useForm<ICreatePickupPointRequest>();
  const watchedCityName = Form.useWatch('cityName', form);

  const triggerRevalidation = async () => {
    await revalidateWorkspace(WorkspaceEntityType.PICKUP_POINT);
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

  const syncMapWithAddress = useMemo(
    () =>
      debounce(async (cityName?: string, address?: string) => {
        if (!cityName) return;
        try {
          const results = await geocodingService.searchWithCityBias(cityName, address);
          if (results && results.length > 0) {
            form.setFieldValue('mapLocation', results[0].value);
          }
        } catch (error) {
          console.error('Failed to sync map with address:', error);
        }
      }, 1000),
    [form],
  );

  const updateFormCity = (cityName?: string, shouldSyncMap = true) => {
    if (!cityName) return;

    const matchedDbCity = dbCities.find(
      (c) =>
        c.name.toLowerCase().trim() === cityName.toLowerCase().trim() ||
        c.name.toLowerCase().includes(cityName.toLowerCase()) ||
        cityName.toLowerCase().includes(c.name.toLowerCase()),
    );

    if (matchedDbCity) {
      form.setFieldsValue({
        cityId: matchedDbCity.id,
        cityName: matchedDbCity.name,
      });
    } else {
      form.setFieldsValue({
        cityName: cityName,
        cityId: undefined,
      });
    }

    if (shouldSyncMap) {
      syncMapWithAddress(cityName, form.getFieldValue('address'));
    }
  };

  const handleTableChange = (
    pagination: TablePaginationConfig,
    _filters: any,
    sorter: SorterResult<IPickupPoint> | SorterResult<IPickupPoint>[],
  ) => {
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    updateUrl({
      page: pagination.current,
      limit: pagination.pageSize,
      sortBy: s.order ? (Array.isArray(s.field) ? 'cityName' : (s.field as string)) : undefined,
      sortOrder: s.order === 'ascend' ? 'ASC' : s.order === 'descend' ? 'DESC' : undefined,
    });
  };

  const handleSearch = (value: string) => updateUrl({ search: value, page: 1 });
  const handleCityFilter = (value: string) => updateUrl({ city: value || undefined, page: 1 });
  const handleSalonFilter = (value: string) =>
    updateUrl({
      isSalon: value === 'salon' ? 'true' : value === 'point' ? 'false' : undefined,
      page: 1,
    });

  const handleGeocoderSelect = (result: GeocodingResult) => {
    form.setFieldValue('mapLocation', result.value);
    const addressStr = [result.street || result.name, result.housenumber].filter(Boolean).join(' ');
    form.setFieldValue('address', addressStr);
    updateFormCity(result.city, false);
  };

  const handleLocationSelect = (data: { address: string; city: string }) => {
    updateFormCity(data.city, false);
    if (data.address) {
      form.setFieldValue('address', data.address);
    }
  };

  const showModal = (point?: IPickupPoint) => {
    if (point) {
      setEditingPoint(point);
      form.setFieldsValue({
        name: point.name,
        address: point.address,
        phone: point.phone,
        isSalon: point.isSalon,
        cityId: point.cityId,
        cityName: point.city?.name,
        mapLocation: point.mapLocation,
      });
    } else {
      setEditingPoint(null);
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingPoint(null);
    form.resetFields();
  };

  const onFinish = async (values: ICreatePickupPointRequest) => {
    try {
      if (editingPoint) {
        await updatePoint({ id: editingPoint.id, body: values }).unwrap();
        message.success('Точку видачі оновлено');
      } else {
        await createPoint(values).unwrap();
        message.success('Точку видачі додано');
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
      await deletePoint(id).unwrap();
      message.success('Видалено');
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      message.error('Помилка при видаленні');
    }
  };

  return {
    state: {
      isModalVisible,
      isCreating,
      isUpdating,
      editingPoint,
      canManage,
      watchedCityName,
      mapPoints,
      sortedCities,
    },
    forms: { form },
    handlers: {
      showModal,
      handleCancel,
      onFinish,
      handleDelete,
      handleSearch,
      handleCityFilter,
      handleSalonFilter,
      handleTableChange,
      handleGeocoderSelect,
      handleLocationSelect,
      updateFormCity,
      syncMapWithAddress,
    },
  };
};
