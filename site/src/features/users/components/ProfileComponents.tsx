'use client';

import React from 'react';
import Image from 'next/image';
import { IUser } from '@common';
import { Button } from '@/components/ui/Button';

interface ProfileInfoProps {
  user: IUser;
}

export const ProfileInfo: React.FC<ProfileInfoProps> = ({ user }) => {
  return (
    <div className="lg:col-span-2 bg-white rounded-[32px] p-8 shadow-sm border border-gray-100 flex flex-col gap-8">
      <div className="flex items-center gap-6 pb-8 border-b border-gray-50">
        <div className="w-24 h-24 bg-brand-accent/10 rounded-full flex items-center justify-center text-brand-accent overflow-hidden relative">
          <Image src="/account.svg" alt="Avatar" width={64} height={64} />
        </div>
        <div>
          <h2 className="text-[28px] font-bold text-brand-navy">
            {user.name} {user.surname}
          </h2>
          <span className="bg-brand-accent/10 text-brand-accent px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider">
            {user.role}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        <div className="flex flex-col gap-1.5">
          <span className="text-gray-400 text-sm">Електронна пошта</span>
          <span className="text-[18px] font-semibold text-brand-navy">{user.email}</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-gray-400 text-sm">Номер телефону</span>
          <span className="text-[18px] font-semibold text-brand-navy">
            {user.phone || 'Не вказано'}
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-gray-400 text-sm">ID користувача</span>
          <span className="text-[18px] font-semibold text-brand-navy">#{user.id}</span>
        </div>
        {user.companyId && (
          <div className="flex flex-col gap-1.5">
            <span className="text-gray-400 text-sm">ID компанії</span>
            <span className="text-[18px] font-semibold text-brand-accent">#{user.companyId}</span>
          </div>
        )}
      </div>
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

      <div className="bg-brand-navy rounded-[24px] p-6 shadow-lg flex flex-col gap-4 text-white">
        <h3 className="font-bold border-b border-white/10 pb-3">Drivefy Plus</h3>
        <p className="text-gray-300 text-sm">
          Отримуйте спеціальні пропозиції та знижки на оренду авто.
        </p>
        <Button className="w-full h-[48px] border-white/20 border text-white bg-transparent hover:bg-white/10">
          Дізнатися більше
        </Button>
      </div>
    </div>
  );
};
