import { SavedCards } from '@/features/payments/components/SavedCards';
import { PaymentsHistory } from '@/features/payments/components/PaymentsHistory';

export default function FinancesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 flex flex-col gap-10">
      <div>
        <h1 className="text-3xl font-extrabold text-brand-navy mb-6">Фінанси</h1>
        <h2 className="text-lg font-bold text-brand-navy mb-3">Збережені картки</h2>
        <SavedCards />
      </div>

      <div>
        <h2 className="text-lg font-bold text-brand-navy mb-3">Історія платежів</h2>
        <PaymentsHistory />
      </div>
    </div>
  );
}
