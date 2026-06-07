import { CarStatus, ICar } from "@common";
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
    // Extract uploaded image URLs
    const images = values.images
      ?.map((file: any) => {
        if (file.response?.data?.data?.[0]?.path) return file.response.data.data[0].path;
        if (file.response?.data?.[0]?.path) return file.response.data[0].path;
        if (file.response?.[0]?.path) return file.response[0].path;
        if (file.url) return file.url;
        return null;
      })
      .filter(Boolean) || [];

    return {
      ...values,
      dailyPrice: values.dailyPrice?.toString(),
      companyId: companyId || values.companyId,
      engineCapacity: values.engineCapacity ? Number(values.engineCapacity) : undefined,
      seatsCount: values.seatsCount ? Number(values.seatsCount) : undefined,
      nextMaintenanceDate: values.nextMaintenanceDate?.toISOString(),
      insuranceExpiryDate: values.insuranceExpiryDate?.toISOString(),
      images,
      // Temporarily use the first image as the primary imageUrl if it exists
      imageUrl: images.length > 0 ? images[0] : null,
    };
  }

  /**
   * Formats API car data for Form initial values
   */
  static formatCarForForm(car: ICar): any {
    // Map string[] images to Ant Design UploadFile objects
    const formattedImages = (car.images || (car.imageUrl ? [car.imageUrl] : [])).map((url, index) => ({
      uid: `-${index}`,
      name: url.split('/').pop() || `image-${index}.webp`,
      status: 'done',
      url,
    }));

    return {
      ...car,
      engineCapacity: car.engineCapacity ? parseFloat(car.engineCapacity.toString()) : undefined,
      seatsCount: car.seatsCount ? Number(car.seatsCount) : 5,
      nextMaintenanceDate: car.nextMaintenanceDate ? dayjs(car.nextMaintenanceDate) : undefined,
      insuranceExpiryDate: car.insuranceExpiryDate ? dayjs(car.insuranceExpiryDate) : undefined,
      images: formattedImages,
    };
  }
}
