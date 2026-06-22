import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RentalSuccessDetails } from './RentalSuccessDetails';
import { makeRental } from '@/test/fixtures';

describe('RentalSuccessDetails', () => {
  it('shows default title and subtitle', () => {
    render(<RentalSuccessDetails rental={makeRental()} />);
    expect(screen.getByText('Бронювання підтверджено!')).toBeInTheDocument();
    expect(screen.getByText('Покажіть цей QR-код у пункті видачі')).toBeInTheDocument();
  });

  it('honors custom title and subtitle', () => {
    render(<RentalSuccessDetails rental={makeRental()} title="Готово" subtitle="Деталі" />);
    expect(screen.getByText('Готово')).toBeInTheDocument();
    expect(screen.getByText('Деталі')).toBeInTheDocument();
  });

  it('renders the QR image when present', () => {
    render(<RentalSuccessDetails rental={makeRental({ qrCode: 'data:image/png;base64,QQ' })} />);
    expect(screen.getByAltText('QR код бронювання')).toBeInTheDocument();
  });

  it('shows booking number, period and amount', () => {
    render(
      <RentalSuccessDetails
        rental={makeRental({
          id: 7,
          total_amount: '198.00',
          start_date: '2026-02-01T00:00:00Z',
          end_date: '2026-02-05T00:00:00Z',
        })}
      />,
    );
    expect(screen.getByText('#7')).toBeInTheDocument();
    expect(screen.getByText('01.02.2026 — 05.02.2026')).toBeInTheDocument();
    expect(screen.getByText('$198.00')).toBeInTheDocument();
  });

  it('links the car and pickup point', () => {
    render(<RentalSuccessDetails rental={makeRental({ carId: 'car-9' })} />);
    const carLink = screen.getByRole('link', { name: /Toyota Corolla/ });
    expect(carLink).toHaveAttribute('href', '/cars/car-9');
    const pickupLink = screen.getByRole('link', { name: /Центральний пункт/ });
    expect(pickupLink).toHaveAttribute('href', '/pickup-point/10');
  });

  it('hides the confirmation check icon when showConfirmation is false', () => {
    const { container } = render(
      <RentalSuccessDetails rental={makeRental()} showConfirmation={false} />,
    );
    // the green check is the only svg with this path; assert the success badge is gone
    expect(container.querySelector('.bg-green-50.text-green-500')).toBeNull();
  });
});
