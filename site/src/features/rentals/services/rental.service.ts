import { RentalStatus, ICar } from "@common";
import dayjs from 'dayjs';

export class RentalService {
  /**
   * Maps rental status to localized UI display (label and color)
   */
  static getStatusDisplay(status: string | RentalStatus): { label: string; color: string } {
    switch (status) {
      case RentalStatus.PENDING:
        return { label: 'В очікуванні', color: 'orange' };
      case RentalStatus.AWAITING_PICKUP:
        return { label: 'Очікує видачі', color: 'gold' };
      case RentalStatus.ACTIVE:
        return { label: 'Активна', color: 'blue' };
      case RentalStatus.COMPLETED:
        return { label: 'Завершена', color: 'green' };
      case RentalStatus.CANCELLED:
        return { label: 'Скасована', color: 'red' };
      default:
        return { label: status, color: 'default' };
    }
  }

  /**
   * Calculates the number of days between two dates
   */
  static calculateDays(startDate: string | Date, endDate: string | Date): number {
    const start = dayjs(startDate);
    const end = dayjs(endDate);
    
    if (!start.isValid() || !end.isValid() || end.isBefore(start)) {
      return 0;
    }
    
    // Add 1 because same day rental counts as 1 day
    return end.diff(start, 'day') + 1;
  }

  /**
   * Calculates the total price for a rental
   */
  static calculateTotalPrice(dailyPrice: string | number, days: number): number {
    const price = typeof dailyPrice === 'string' ? parseFloat(dailyPrice) : dailyPrice;
    if (isNaN(price) || days <= 0) return 0;
    
    return price * days;
  }

  /**
   * Generates a summary text for a rental duration
   */
  static getDurationSummary(startDate: string, endDate: string): string {
    const days = this.calculateDays(startDate, endDate);
    if (days === 0) return 'Невірна тривалість';
    
    if (days === 1) return '1 день';
    if (days >= 2 && days <= 4) return `${days} дні`;
    return `${days} днів`;
  }
}
