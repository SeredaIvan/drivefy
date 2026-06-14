import React from 'react';
import { Modal, Form, Input, Select, Switch, Button } from 'antd';
import dynamic from 'next/dynamic';
import { IPickupPoint, ICreatePickupPointRequest } from '../api/locations.api';
import { SearchableSelect } from '@/components/ui/SearchableSelect';
import { geocodingService } from '@/services/geocodingService/geocoding.service';

const MapPicker = dynamic(() => import('@/components/ui/MapPicker'), {
  ssr: false,
  loading: () => (
    <div className="h-[300px] w-full bg-gray-100 animate-pulse rounded-xl flex items-center justify-center">
      Завантаження карти...
    </div>
  ),
});

interface PickupPointModalProps {
  visible: boolean;
  editingPoint: IPickupPoint | null;
  form: any;
  watchedCityName: string;
  sortedCities: any[];
  isLoading: boolean;
  onCancel: () => void;
  onFinish: (values: ICreatePickupPointRequest) => void;
  onGeocoderSelect: (result: any) => void;
  onLocationSelect: (data: any) => void;
  onCityChange: (value: string) => void;
  onAddressChange: (address: string) => void;
}

export const PickupPointModal: React.FC<PickupPointModalProps> = ({
  visible,
  editingPoint,
  form,
  watchedCityName,
  sortedCities,
  isLoading,
  onCancel,
  onFinish,
  onGeocoderSelect,
  onLocationSelect,
  onCityChange,
  onAddressChange,
}) => {
  return (
    <Modal
      title={editingPoint ? 'Редагувати точку видачі' : 'Додати нову точку'}
      open={visible}
      onCancel={onCancel}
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
          if ('address' in changedValues && changedValues.address !== undefined) {
            onAddressChange(changedValues.address);
          }
        }}
        initialValues={{ isSalon: false }}
        className="mt-4"
      >
        <Form.Item
          label="Швидкий пошук адреси"
          tooltip="Знайдіть адресу, щоб автоматично заповнити карту та поля нижче"
        >
          <SearchableSelect
            onLocationSelect={onGeocoderSelect}
            loadOptions={(query) => geocodingService.searchWithCityBias(watchedCityName, query)}
          />
        </Form.Item>
        <Form.Item name="mapLocation" label="Локація на карті (клікніть, щоб обрати)">
          <MapPicker onLocationData={onLocationSelect} />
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
            name="cityName"
            label="Місто"
            rules={[{ required: true, message: 'Оберіть місто' }]}
          >
            <Select
              showSearch
              placeholder="Оберіть місто"
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={sortedCities.map((c) => ({ label: c.ua, value: c.ua }))}
              onChange={onCityChange}
            />
          </Form.Item>
          <Form.Item name="cityId" hidden>
            <Input />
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
        <Form.Item name="isSalon" label="Це автосалон?" valuePropName="checked">
          <Switch />
        </Form.Item>
        <Form.Item className="mb-0 flex justify-end gap-2 mt-6">
          <Button onClick={onCancel}>Скасувати</Button>
          <Button type="primary" htmlType="submit" loading={isLoading} className="ml-2">
            {editingPoint ? 'Зберегти' : 'Створити'}
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
};
