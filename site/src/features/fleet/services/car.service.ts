import { CarStatus, ICar } from '@common';
import dayjs from 'dayjs';
import { getFullImageUrl } from '@/common/utils/image.utils';

export class CarService {
  /**
   * Maps car status to UI tag color
   */
  static getStatusColor(status: CarStatus): string {
    switch (status) {
      case CarStatus.AVAILABLE:
        return 'green';
      case CarStatus.RENTED:
        return 'blue';
      case CarStatus.MAINTENANCE:
        return 'orange';
      case CarStatus.UNAVAILABLE:
        return 'red';
      default:
        return 'default';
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
        type: 'missing',
      };
    }

    const expiry = dayjs(car.insuranceExpiryDate);
    const now = dayjs();

    if (expiry.isBefore(now, 'day')) {
      return {
        color: '#EF4444',
        text: 'Термін дії страховки закінчився',
        actionRequired: true,
        type: 'expired',
      };
    }

    if (expiry.diff(now, 'month', true) <= 2) {
      return {
        color: '#F59E0B',
        text: `Страховка скоро закінчиться (${expiry.format('DD.MM.YYYY')})`,
        actionRequired: false,
        type: 'warning',
      };
    }

    return {
      color: '#10B981',
      text: 'Страховка дійсна',
      actionRequired: false,
      type: 'valid',
    };
  }

  /**
   * Formats form values into API request payload
   */
  static formatCarPayload(values: any, companyId?: number): any {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';
    const baseUrl = apiUrl.replace(/\/api$/, '');

    // Extract uploaded image URLs
    const images =
      values.images
        ?.map((file: any) => {
          // 1. Existing images (from formatCarForForm)
          if (file.url && !file.response) {
            return file.url.startsWith(baseUrl) ? file.url.replace(baseUrl, '') : file.url;
          }

          // 2. Newly uploaded images (from Ant Design response)
          const response = file.response;
          if (!response) {
            return null;
          }

          // Extremely robust search for the path
          const findInObject = (obj: any): string | null => {
            if (!obj || typeof obj !== 'object') return null;

            if (typeof obj.path === 'string') return obj.path;
            if (typeof obj.url === 'string') return obj.url;

            if (Array.isArray(obj)) {
              for (const item of obj) {
                const p = findInObject(item);
                if (p) return p;
              }
            }

            if (obj.data) return findInObject(obj.data);
            if (obj.items) return findInObject(obj.items);

            // Check all properties
            for (const key in obj) {
              if (['data', 'items', 'path', 'url'].includes(key)) continue;
              if (typeof obj[key] === 'object') {
                const p = findInObject(obj[key]);
                if (p) return p;
              }
            }
            return null;
          };

          return findInObject(response);
        })
        .filter(Boolean) || [];

    const payload = {
      ...values,
      dailyPrice: values.dailyPrice?.toString(),
      companyId: companyId || values.companyId,
      engineCapacity: values.engineCapacity ? Number(values.engineCapacity) : undefined,
      seatsCount: values.seatsCount ? Number(values.seatsCount) : undefined,
      nextMaintenanceDate: values.nextMaintenanceDate?.toISOString(),
      insuranceExpiryDate: values.insuranceExpiryDate?.toISOString(),
      images,
      imageUrl: images.length > 0 ? images[0] : null,
    };

    return payload;
  }

  /**
   * Formats API car data for Form initial values
   */
  static formatCarForForm(car: ICar): any {
    // Map string[] images to Ant Design UploadFile objects
    const carImages =
      car.images && car.images.length > 0 ? car.images : car.imageUrl ? [car.imageUrl] : [];

    const formattedImages = carImages.map((url, index) => {
      return {
        uid: `-${index}`,
        name: url.split('/').pop() || `image-${index}.webp`,
        status: 'done',
        url: getFullImageUrl(url),
        // Keep the original relative path in a custom field if needed,
        // but Ant Design uses 'url' for display.
        // We'll extract it back in formatCarPayload.
      };
    });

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
