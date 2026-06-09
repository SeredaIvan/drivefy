import { Suspense } from 'react';
import { SuccessContent } from './SuccessContent';

export default function RentalSuccessPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 bg-gray-50">
      <Suspense fallback={<div className="text-gray-400">Завантаження…</div>}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}
