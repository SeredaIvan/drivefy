import { useState, useMemo } from 'react';
import dayjs from 'dayjs';
import { IRental } from '@common';

export const useBookingLogic = (dailyPrice: string | number) => {
  const [startDate, setStartDate] = useState<string>(dayjs().add(1, 'day').format('YYYY-MM-DD'));
  // No default end date: pre-filling a range can span across disabled (booked /
  // maintenance) dates. The user must explicitly pick the end date, which the
  // DateRangePicker validates against the disabled ranges.
  const [endDate, setEndDate] = useState<string>('');

  const price = typeof dailyPrice === 'string' ? parseFloat(dailyPrice) : dailyPrice;

  const bookingDetails = useMemo(() => {
    const start = dayjs(startDate);
    const end = dayjs(endDate);

    let days = 0;
    if (
      start.isValid() &&
      end.isValid() &&
      (end.isSame(start, 'day') || end.isAfter(start, 'day'))
    ) {
      days = end.diff(start, 'day') + 1;
    }

    const rentalTotal = price * days;
    const insuranceFee = days > 0 ? 15 : 0; // Standard fixed fee
    const serviceFee = days > 0 ? 5 : 0;

    return {
      days,
      rentalTotal,
      insuranceFee,
      serviceFee,
      totalAmount: rentalTotal + insuranceFee + serviceFee,
      isValid: days > 0,
    };
  }, [startDate, endDate, price]);

  const handleBooking = async () => {
    if (!bookingDetails.isValid) return;
    // Logic for redirect to checkout or create pending rental
    console.log('Initiating booking...', { startDate, endDate, total: bookingDetails.totalAmount });
  };

  return {
    state: {
      startDate,
      endDate,
      ...bookingDetails,
    },
    setStartDate,
    setEndDate,
    handleBooking,
  };
};
