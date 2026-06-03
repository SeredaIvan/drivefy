'use client';

import React from 'react';
import { RegisterForm } from '@/features/auth/components/RegisterForm';

export default function RegisterPage() {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-80px)] bg-brand-light-gray p-4 py-12">
      <RegisterForm />
    </div>
  );
}
