'use client';

import React, { useState, useMemo } from 'react';
import { 
  Button, 
  Space, 
  Modal, 
  Form, 
  Input, 
  Tag, 
  App, 
  Popconfirm,
  Typography,
  Select,
  Switch,
  Tooltip
} from 'antd';
import { 
  EditOutlined, 
  DeleteOutlined, 
  PlusOutlined,
  SearchOutlined,
  HomeOutlined,
  EnvironmentOutlined
} from '@ant-design/icons';
import { 
  useCreatePickupPointMutation, 
  useUpdatePickupPointMutation, 
  useDeletePickupPointMutation,
  useGetCompanyPickupPointsForMapQuery,
  IPickupPoint,
  ICreatePickupPointRequest,
} from '@/services/features/pickup-points.api';
import { useGetCitiesQuery } from '@/services/features/cities.api';
import { useSelector } from 'react-redux';
import { selectIsOwner, selectCurrentUser } from '@/store/auth.slice';
import { IApiError, IPaginatedResponse } from '@/common/types/api';
import dynamic from 'next/dynamic';
import debounce from 'lodash.debounce';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { revalidateWorkspace } from '@/services/server/workspace-revalidate';
import { WorkspaceEntityType } from '@/common/types/workspace';
import { DEFAULT_PAGE_SIZE } from '@/common/constants/pagination';
import { getSortOrder } from '@/common/utils/table.utils';
import type { TablePaginationConfig } from 'antd';
import type { SorterResult, ColumnsType } from 'antd/es/table/interface';

import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { geocodingService, GeocodingResult } from '@/services/geocodingService/geocoding.service';
import { BaseTable } from '@/components/ui/BaseTable';
import { UkraineCitiesService } from '@/services/ukraine-cities.service';

const MapPicker = dynamic(() => import('@/components/ui/MapPicker'), { 
  ssr: false,
  loading: () => <div className="h-[300px] w-full bg-gray-100 animate-pulse rounded-xl flex items-center justify-center">Завантаження карти...</div>
});

const PickupPointsMap = dynamic(() => import('@/components/ui/PickupPointsMap'), {
  ssr: false,
  loading: () => <div className="h-[400px] w-full bg-gray-100 animate-pulse rounded-2xl flex items-center justify-center">Завантаження карти об'єктів...</div>
});

const { Title } = Typography;
const { Option } = Select;

interface PickupPointsClientProps {
  initialData: IPaginatedResponse<IPickupPoint>;
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function PickupPointsClient({ initialData, searchParams }: PickupPointsClientProps) {
  const { message } = App.useApp();
  const router = useRouter();
  const pathname = usePathname();
  const currentSearchParams = useSearchParams();

  const [createPoint, { isLoading: isCreating }] = useCreatePickupPointMutation();
  const [updatePoint, { isLoading: isUpdating }] = useUpdatePickupPointMutation();
  const [deletePoint] = useDeletePickupPointMutation();
  const { data: mapData } = useGetCompanyPickupPointsForMapQuery();
  const rtkMapPoints = mapData?.items || [];

  const isOwner = useSelector(selectIsOwner);
  const user = useSelector(selectCurrentUser);
  const { data: dbCitiesData } = useGetCitiesQuery();
  const dbCities = dbCitiesData?.items || [];
  
  // Use sorted static list of regional centers and other cities for dropdowns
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
    () => debounce(async (cityName?: string, address?: string) => {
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
    [form]
  );

  const updateFormCity = (cityName?: string, shouldSyncMap = true) => {
    if (!cityName) return;

    const matchedDbCity = dbCities.find(c => 
      c.name.toLowerCase().trim() === cityName.toLowerCase().trim() ||
      c.name.toLowerCase().includes(cityName.toLowerCase()) || 
      cityName.toLowerCase().includes(c.name.toLowerCase())
    );

    if (matchedDbCity) {
      form.setFieldsValue({
        cityId: matchedDbCity.id,
        cityName: matchedDbCity.name
      });
    } else {
      form.setFieldsValue({
        cityName: cityName,
        cityId: undefined
      });
    }

    if (shouldSyncMap) {
      syncMapWithAddress(cityName, form.getFieldValue('address'));
    }
  };

  const handleTableChange = (
    pagination: TablePaginationConfig, 
    _filters: any, 
    sorter: SorterResult<IPickupPoint> | SorterResult<IPickupPoint>[]
  ) => {
    const s = Array.isArray(sorter) ? sorter[0] : sorter;
    
    updateUrl({
      page: pagination.current,
      limit: pagination.pageSize,
      sortBy: s.order ? (Array.isArray(s.field) ? 'cityName' : (s.field as string)) : undefined,
      sortOrder: s.order === 'ascend' ? 'ASC' : s.order === 'descend' ? 'DESC' : undefined,
    });
  };

  const handleSearch = (value: string) => {
    updateUrl({ search: value, page: 1 });
  };

  const handleCityFilter = (value: string) => {
    updateUrl({ city: value || undefined, page: 1 });
  };

  const handleSalonFilter = (value: string) => {
    updateUrl({ isSalon: value === 'salon' ? 'true' : value === 'point' ? 'false' : undefined, page: 1 });
  };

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
      const payload = { ...values };
      
      if (editingPoint) {
        await updatePoint({ id: editingPoint.id, body: payload }).unwrap();
        message.success('Точку видачі оновлено');
      } else {
        await createPoint(payload).unwrap();
        message.success('Точку видачі додано');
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
      await deletePoint(id).unwrap();
      message.success('Видалено');
      await triggerRevalidation();
      router.refresh();
    } catch (err: unknown) {
      message.error('Помилка при видаленні');
    }
  };

  const columns: ColumnsType<IPickupPoint> = [
    {
      title: 'Назва',
      dataIndex: 'name',
      key: 'name',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'name', searchParams.sortOrder),
      render: (name: string, record: IPickupPoint) => (
        <Space>
          {record.isSalon ? (
            <Tooltip title="Автосалон">
              <HomeOutlined className="text-orange-500" />
            </Tooltip>
          ) : (
            <Tooltip title="Точка видачі">
              <EnvironmentOutlined className="text-blue-500" />
            </Tooltip>
          )}
          <span className="font-medium">{name}</span>
          {record.isSalon && <Tag color="orange" className="ml-1">Салон</Tag>}
        </Space>
      ),
    },
    {
      title: 'Місто',
      dataIndex: ['city', 'name'],
      key: 'city',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'cityName', searchParams.sortOrder),
    },
    {
      title: 'Адреса',
      dataIndex: 'address',
      key: 'address',
      sorter: true,
      sortOrder: getSortOrder(searchParams.sortBy as string, 'address', searchParams.sortOrder),
    },
    {
      title: 'Телефон',
      dataIndex: 'phone',
      key: 'phone',
    },
    {
      title: 'Дії',
      key: 'actions',
      render: (_: unknown, record: IPickupPoint) => (
        <Space size="middle">
          {isOwner && (
            <>
              <Button type="text" icon={<EditOutlined />} onClick={() => showModal(record)} />
              <Popconfirm
                title="Ви дійсно хочете видалити цю точку?"
                onConfirm={() => handleDelete(record.id)}
                okText="Так"
                cancelText="Ні"
              >
                <Button type="text" danger icon={<DeleteOutlined />} />
              </Popconfirm>
            </>
          )}
          {!isOwner && <span className="text-gray-400 text-xs">Тільки перегляд</span>}
        </Space>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <Title level={2}>Точки видачі</Title>
          <p className="text-gray-500">Керуйте локаціями, де клієнти можуть забрати авто</p>
        </div>
        {isOwner && (
          <Button type="primary" icon={<PlusOutlined />} size="large" onClick={() => showModal()}>
            Додати точку
          </Button>
        )}
      </div>

      <PickupPointsMap points={rtkMapPoints} />

      <div className="bg-white shadow-sm rounded-2xl border border-gray-100 p-4 mb-6">
        <div className="flex justify-between items-center flex-wrap gap-4 px-1">
          <Space size="middle" className="flex-wrap">
            <Input.Search 
              placeholder="Пошук за назвою або адресою" 
              onSearch={handleSearch}
              defaultValue={searchParams.search as string}
              className="w-64"
              allowClear
            />
            <Select 
              showSearch
              placeholder="Фільтр за містом" 
              className="w-48"
              allowClear
              onChange={handleCityFilter}
              defaultValue={searchParams.city as string}
              options={sortedCities.map(c => ({ label: c.ua, value: c.ua }))}
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
            <Select 
              placeholder="Тип локації" 
              className="w-40"
              allowClear
              onChange={handleSalonFilter}
              defaultValue={searchParams.isSalon === 'true' ? 'salon' : searchParams.isSalon === 'false' ? 'point' : undefined}
            >
              <Option value="salon">Автосалони</Option>
              <Option value="point">Точки видачі</Option>
            </Select>
          </Space>
        </div>
      </div>

      <BaseTable 
        columns={columns} 
        dataSource={initialData.items} 
        rowKey="id" 
        onChange={handleTableChange}
        total={initialData.total}
        currentPage={Number(searchParams.page) || 1}
        pageSize={Number(searchParams.limit) || DEFAULT_PAGE_SIZE}
      />

      <Modal
        title={editingPoint ? 'Редагувати точку видачі' : 'Додати нову точку'}
        open={isModalVisible}
        onCancel={handleCancel}
        footer={null}
        destroyOnHidden
        width={800}
        style={{ top: 50 }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          onValuesChange={(changedValues) => {
            if ('address' in changedValues) {
              syncMapWithAddress(form.getFieldValue('cityName'), changedValues.address);
            }
          }}
          initialValues={{ isSalon: false }}
          className="mt-4"
        >
          <Form.Item label="Швидкий пошук адреси" tooltip="Знайдіть адресу, щоб автоматично заповнити карту та поля нижче">
            <SearchableSelect 
              onLocationSelect={handleGeocoderSelect} 
              loadOptions={(query) => geocodingService.searchWithCityBias(watchedCityName, query)}
            />
          </Form.Item>
          <Form.Item name="mapLocation" label="Локація на карті (клікніть, щоб обрати)">
            <MapPicker onLocationData={handleLocationSelect} />
          </Form.Item>
          <Form.Item name="name" label="Назва локації" rules={[{ required: true, message: 'Введіть назву' }]}>
            <Input placeholder="Наприклад: Головний офіс або Назва ТЦ" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-4">
            <Form.Item name="cityName" label="Місто" rules={[{ required: true, message: 'Оберіть місто' }]}>
              <Select 
                showSearch
                placeholder="Оберіть місто"
                filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                options={sortedCities.map(c => ({ label: c.ua, value: c.ua }))}
                onChange={(value) => updateFormCity(value)}
              />
            </Form.Item>
            <Form.Item name="cityId" hidden><Input /></Form.Item>
            <Form.Item name="phone" label="Телефон" rules={[{ required: true, message: 'Введіть телефон' }]}>
              <Input placeholder="+380..." />
            </Form.Item>
          </div>
          <Form.Item name="address" label="Адреса" rules={[{ required: true, message: 'Введіть адресу' }]}>
            <Input placeholder="вул. Центральна, 1" />
          </Form.Item>
          <Form.Item name="isSalon" label="Це автосалон?" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item className="mb-0 flex justify-end gap-2 mt-6">
            <Button onClick={handleCancel}>Скасувати</Button>
            <Button type="primary" htmlType="submit" loading={isCreating || isUpdating} className="ml-2">
              {editingPoint ? 'Зберегти' : 'Створити'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
