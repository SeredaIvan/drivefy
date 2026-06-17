'use client';

import React from 'react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '@/store/auth.slice';
import { Button } from '@/components/ui/Button';
import { useProfileLogic } from '@/features/users/hooks/useProfileLogic';
import { ProfileInfo, ProfileSidebar } from '@/features/users/components/ProfileComponents';

export default function ProfilePage() {
  const user = useSelector(selectCurrentUser);
  const {
    handleLogout,
    isLoggingOut,
    handleUpdateProfile,
    isUpdating,
    handleAvatarUpload,
    isUploading,
  } = useProfileLogic();

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <h1 className="text-2xl font-bold text-brand-navy">Ви не авторизовані</h1>
        <Button link="/login">Увійти в акаунт</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-light-gray p-4 md:p-8 lg:p-12">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        <h1 className="text-4xl font-bold text-brand-navy">Мій профіль</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <ProfileInfo
            user={user}
            onUpdate={handleUpdateProfile}
            isUpdating={isUpdating}
            onAvatarUpload={handleAvatarUpload}
            isAvatarUploading={isUploading}
          />
          <ProfileSidebar onLogout={handleLogout} isLoggingOut={isLoggingOut} />
        </div>
      </div>
    </div>
  );
}
