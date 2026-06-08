'use client';

import React from 'react';
import { BusinessRegisterForm } from '@/features/auth/components/BusinessRegisterForm';

export default function RegisterOwnerPage() {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] bg-brand-light-gray p-4 py-12">
      <BusinessRegisterForm />
    </div>
  );
}
