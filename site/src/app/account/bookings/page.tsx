import { MyBookingsList } from '@/features/rentals/components/MyBookingsList';

export default function BookingsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold text-brand-navy mb-8">Мої бронювання</h1>
      <MyBookingsList />
    </div>
  );
}
