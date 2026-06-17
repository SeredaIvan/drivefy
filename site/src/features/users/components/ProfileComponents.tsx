'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { IUser } from '@common';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { UserOutlined, CameraOutlined, LoadingOutlined, EditOutlined } from '@ant-design/icons';
import { getFullImageUrl } from '@/common/utils/image.utils';

interface ProfileInfoProps {
  user: IUser;
  onUpdate: (data: any) => Promise<void>;
  isUpdating: boolean;
  onAvatarUpload: (file: File) => Promise<void>;
  isAvatarUploading: boolean;
}

const DisplayField: React.FC<{ label: string; value?: string | null }> = ({ label, value }) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-[14px] font-semibold text-brand-navy ml-1">{label}</span>
    <div className="w-full min-h-[48px] px-4 py-2.5 bg-gray-50 border-2 border-gray-100 rounded-[8px] text-brand-navy text-[16px] flex items-center">
      {value || <span className="text-gray-400">—</span>}
    </div>
  </div>
);

export const ProfileInfo: React.FC<ProfileInfoProps> = ({
  user,
  onUpdate,
  isUpdating,
  onAvatarUpload,
  isAvatarUploading,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    name: user.name,
    surname: user.surname,
    phone: user.phone,
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async () => {
    const updateData: any = { ...formData };
    if (!updateData.password) delete updateData.password;
    await onUpdate(updateData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      name: user.name,
      surname: user.surname,
      phone: user.phone,
      password: '',
    });
    setIsEditing(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onAvatarUpload(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="lg:col-span-2 bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 flex flex-col gap-8">
      <div className="flex flex-col md:flex-row items-center gap-6 pb-8 border-b border-gray-50">
        <div className="relative">
          <div className="w-24 h-24 bg-brand-accent/10 rounded-full flex items-center justify-center text-brand-accent overflow-hidden border-[3px] border-[#171717]">
            {user.avatarUrl ? (
              <Image
                src={getFullImageUrl(user.avatarUrl)}
                alt="Avatar"
                width={96}
                height={96}
                unoptimized
                className="w-full h-full object-cover"
              />
            ) : (
              <UserOutlined style={{ fontSize: 48 }} />
            )}
          </div>
          {/* Camera badge — triggers the hidden file input, same principle as company settings */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isAvatarUploading}
            aria-label="Оновити фото"
            className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-brand-accent text-white flex items-center justify-center shadow-md border-2 border-white hover:bg-brand-accent/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isAvatarUploading ? <LoadingOutlined /> : <CameraOutlined />}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
        </div>

        <div className="flex-1 text-center md:text-left">
          <h2 className="text-[28px] font-bold text-brand-navy">
            {user.name} {user.surname}
          </h2>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-1">
            <span className="bg-brand-accent/10 text-brand-accent px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider">
              {user.role}
            </span>
          </div>
        </div>

        {!isEditing && (
          <Button
            onClick={() => setIsEditing(true)}
            className="bg-transparent border border-gray-200 text-gray-600 hover:bg-gray-50 h-10 px-4 flex items-center gap-2"
          >
            <EditOutlined />
            Редагувати
          </Button>
        )}
      </div>

      {isEditing ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <Input label="Ім'я" name="name" value={formData.name} onChange={handleChange} />
            <Input
              label="Прізвище"
              name="surname"
              value={formData.surname}
              onChange={handleChange}
            />
            <div className="flex flex-col gap-1.5">
              <span className="text-[14px] font-semibold text-brand-navy ml-1">
                Електронна пошта
              </span>
              <div className="w-full h-[48px] px-4 bg-gray-50 border-2 border-gray-100 rounded-[8px] text-gray-400 text-[16px] flex items-center">
                {user.email}
              </div>
              <span className="text-[11px] text-gray-400 ml-1">Email неможливо змінити</span>
            </div>
            <Input
              label="Номер телефону"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
            />
            <Input
              label="Новий пароль"
              name="password"
              type="password"
              placeholder="Залиште порожнім, щоб не змінювати"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button
              onClick={handleCancel}
              className="bg-transparent border border-gray-200 text-gray-600 hover:bg-gray-50"
              width="160px"
            >
              Скасувати
            </Button>
            <Button onClick={handleSave} isLoading={isUpdating} width="200px">
              Зберегти зміни
            </Button>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          <DisplayField label="Ім'я" value={user.name} />
          <DisplayField label="Прізвище" value={user.surname} />
          <DisplayField label="Електронна пошта" value={user.email} />
          <DisplayField label="Номер телефону" value={user.phone} />
        </div>
      )}
    </div>
  );
};

interface ProfileSidebarProps {
  onLogout: () => void;
  isLoggingOut: boolean;
}

export const ProfileSidebar: React.FC<ProfileSidebarProps> = ({ onLogout, isLoggingOut }) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="bg-white rounded-[24px] p-6 shadow-sm border border-gray-100 flex flex-col gap-3">
        <h3 className="font-bold text-brand-navy border-b pb-3">Керування</h3>
        <Button link="/account/bookings" className="w-full h-[52px]">
          Мої бронювання
        </Button>
        <Button
          link="/account/finances"
          className="w-full h-[52px] bg-transparent border border-brand-navy/15 text-brand-navy hover:bg-brand-navy/5"
        >
          Фінанси
        </Button>
        <Button
          onClick={onLogout}
          isLoading={isLoggingOut}
          className="w-full bg-brand-warn hover:bg-red-600 h-[52px]"
        >
          Вийти з акаунту
        </Button>
      </div>
    </div>
  );
};
