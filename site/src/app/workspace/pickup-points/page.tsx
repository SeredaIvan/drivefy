'use client';

import React, { useState } from 'react';
import { 
  Table, 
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
  Switch
} from 'antd';
import { 
  EditOutlined, 
  DeleteOutlined, 
  PlusOutlined 
} from '@ant-design/icons';
import { 
  useGetCompanyPickupPointsQuery, 
  useCreatePickupPointMutation, 
  useUpdatePickupPointMutation, 
  useDeletePickupPointMutation,
  IPickupPoint,
  ICreatePickupPointRequest
} from '@/services/features/pickup-points.api';
import { useGetCitiesQuery } from '@/services/features/cities.api';
import { useSelector } from 'react-redux';
import { selectIsOwner } from '@/store/auth.slice';
import { IApiError } from '@/common/types/api';
import dynamic from 'next/dynamic';

import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { GeocodingResult } from '@/services/geocoding.service';

const MapPicker = dynamic(() => import('@/components/ui/MapPicker'), { 
  ssr: false,
  loading: () => <div className="h-[300px] w-full bg-gray-100 animate-pulse rounded-xl flex items-center justify-center">Завантаження карти...</div>
});

const { Title } = Typography;
const { Option } = Select;

export default function PickupPointsPage() {
  const { message } = App.useApp();
  const { data: points = [], isLoading } = useGetCompanyPickupPointsQuery();
  const { data: cities = [] } = useGetCitiesQuery();
  
  const [createPoint, { isLoading: isCreating }] = useCreatePickupPointMutation();
  const [updatePoint, { isLoading: isUpdating }] = useUpdatePickupPointMutation();
  const [deletePoint] = useDeletePickupPointMutation();

  const isOwner = useSelector(selectIsOwner);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingPoint, setEditingPoint] = useState<IPickupPoint | null>(null);
  const [form] = Form.useForm<ICreatePickupPointRequest>();

  const handleGeocoderSelect = (result: GeocodingResult) => {
    // 1. Set Map Coordinates
    form.setFieldValue('mapLocation', result.value);

    // 2. Set Address
    const addressStr = [result.street || result.name, result.housenumber].filter(Boolean).join(' ');
    form.setFieldValue('address', addressStr);

    // 3. Set City
    if (result.city) {
      const matchedCity = cities.find(c => 
        c.name.toLowerCase().includes(result.city!.toLowerCase()) || 
        result.city!.toLowerCase().includes(c.name.toLowerCase())
      );
      if (matchedCity) {
        form.setFieldValue('cityId', matchedCity.id);
      }
    }
  };

  const handleLocationSelect = (data: { address: string; city: string }) => {
    // 1. Try to find cityId by name (fuzzy match)
    if (data.city) {
      const matchedCity = cities.find(c => 
        c.name.toLowerCase().includes(data.city.toLowerCase()) || 
        data.city.toLowerCase().includes(c.name.toLowerCase())
      );
      if (matchedCity) {
        form.setFieldValue('cityId', matchedCity.id);
      }
    }

    // 2. Set address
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
        await updatePoint({ 
          id: editingPoint.id, 
          body: values 
        }).unwrap();
        message.success('Точку видачі оновлено');
      } else {
        await createPoint(values).unwrap();
        message.success('Точку видачі додано');
      }
      handleCancel();
    } catch (err: unknown) {
      const apiError = err as IApiError;
      message.error(apiError?.data?.message || 'Помилка при збереженні');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deletePoint(id).unwrap();
      message.success('Видалено');
    } catch (err: unknown) {
      message.error('Помилка при видаленні');
    }
  };

  const columns = [
    {
      title: 'Назва',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: IPickupPoint) => (
        <Space>
          <span className="font-medium">{name}</span>
          {record.isSalon && <Tag color="orange">Салон</Tag>}
        </Space>
      ),
    },
    {
      title: 'Місто',
      dataIndex: ['city', 'name'],
      key: 'city',
    },
    {
      title: 'Адреса',
      dataIndex: 'address',
      key: 'address',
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
              <Button 
                type="text" 
                icon={<EditOutlined />} 
                onClick={() => showModal(record)}
              />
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
    <div className="flex flex-col gap-8">
      <div className="flex justify-between items-center">
        <div>
          <Title level={2}>Точки видачі</Title>
          <p className="text-gray-500">Керуйте локаціями, де клієнти можуть забрати авто</p>
        </div>
        {isOwner && (
          <Button 
            type="primary" 
            icon={<PlusOutlined />} 
            size="large"
            onClick={() => showModal()}
          >
            Додати точку
          </Button>
        )}
      </div>

      <Table 
        columns={columns} 
        dataSource={points} 
        rowKey="id" 
        loading={isLoading}
        className="shadow-sm rounded-xl overflow-hidden bg-white"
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
          initialValues={{ isSalon: false }}
          className="mt-4"
        >
          <Form.Item
            label="Швидкий пошук адреси (Photon Geocoder)"
            tooltip="Знайдіть адресу, щоб автоматично заповнити карту та поля нижче"
          >
            <SearchableSelect onLocationSelect={handleGeocoderSelect} />
          </Form.Item>

          <Form.Item
            name="mapLocation"
            label="Локація на карті (клікніть, щоб обрати)"
          >
            <MapPicker onLocationData={handleLocationSelect} />
          </Form.Item>

          <Form.Item
            name="name"
            label="Назва локації"
            rules={[{ required: true, message: 'Введіть назву' }]}
          >
            <Input placeholder="Наприклад: Головний офіс або Назва ТЦ" />
          </Form.Item>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item
              name="cityId"
              label="Місто"
              rules={[{ required: true, message: 'Оберіть місто' }]}
            >
              <Select placeholder="Оберіть місто">
                {cities.map(city => (
                  <Option key={city.id} value={city.id}>{city.name}</Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              name="phone"
              label="Телефон"
              rules={[{ required: true, message: 'Введіть телефон' }]}
            >
              <Input placeholder="+380..." />
            </Form.Item>
          </div>

          <Form.Item
            name="address"
            label="Адреса"
            rules={[{ required: true, message: 'Введіть адресу' }]}
          >
            <Input placeholder="вул. Центральна, 1" />
          </Form.Item>

          <Form.Item
            name="isSalon"
            label="Це автосалон?"
            valuePropName="checked"
          >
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
