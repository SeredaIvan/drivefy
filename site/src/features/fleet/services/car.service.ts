import { CarStatus, ICar } from '@/common/types/cars';
import dayjs from 'dayjs';

export class CarService {
  /**
   * Maps car status to UI tag color
   */
  static getStatusColor(status: CarStatus): string {
    switch (status) {
      case CarStatus.AVAILABLE: return 'green';
      case CarStatus.RENTED: return 'blue';
      case CarStatus.MAINTENANCE: return 'orange';
      case CarStatus.UNAVAILABLE: return 'red';
      default: return 'default';
    }
  }

  /**
   * Calculates insurance status for a car
   */
  static getInsuranceStatus(car: ICar) {
    if (!car.insurancePolicyNumber || !car.insuranceExpiryDate) {
      return { 
        color: '#EF4444', 
        text: 'Страховка відсутня', 
        actionRequired: true,
        type: 'missing' 
      };
    }
    
    const expiry = dayjs(car.insuranceExpiryDate);
    const now = dayjs();
    
    if (expiry.isBefore(now, 'day')) {
      return { 
        color: '#EF4444', 
        text: 'Термін дії страховки закінчився', 
        actionRequired: true,
        type: 'expired'
      };
    }
    
    if (expiry.diff(now, 'month', true) <= 2) {
      return { 
        color: '#F59E0B', 
        text: `Страховка скоро закінчиться (${expiry.format('DD.MM.YYYY')})`, 
        actionRequired: false,
        type: 'warning'
      };
    }
    
    return { 
      color: '#10B981', 
      text: 'Страховка дійсна', 
      actionRequired: false,
      type: 'valid'
    };
  }

  /**
   * Formats form values into API request payload
   */
  static formatCarPayload(values: any, companyId?: number): any {
    return {
      ...values,
      dailyPrice: values.dailyPrice?.toString(),
      companyId: companyId || values.companyId,
      engineCapacity: values.engineCapacity ? Number(values.engineCapacity) : undefined,
      seatsCount: values.seatsCount ? Number(values.seatsCount) : undefined,
      nextMaintenanceDate: values.nextMaintenanceDate?.toISOString(),
      insuranceExpiryDate: values.insuranceExpiryDate?.toISOString(),
    };
  }

  /**
   * Formats API car data for Form initial values
   */
  static formatCarForForm(car: ICar): any {
    return {
      ...car,
      engineCapacity: car.engineCapacity ? parseFloat(car.engineCapacity.toString()) : undefined,
      seatsCount: car.seatsCount ? Number(car.seatsCount) : 5,
      nextMaintenanceDate: car.nextMaintenanceDate ? dayjs(car.nextMaintenanceDate) : undefined,
      insuranceExpiryDate: car.insuranceExpiryDate ? dayjs(car.insuranceExpiryDate) : undefined,
    };
  }
}
