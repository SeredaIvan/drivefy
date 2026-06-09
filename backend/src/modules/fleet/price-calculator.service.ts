import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IPriceBreakdown } from '@common/types';
import { CarsService } from './cars.service';

/** Fallback commission rate (5%) if COMMISSION_RATE is not set in the environment. */
export const DEFAULT_COMMISSION_RATE = 0.05;

/**
 * Centralised pricing logic, shared by the price-preview endpoint, the
 * create-intent flow and the webhook fulfilment. Keeping a single source of
 * truth guarantees the preview the user sees matches what they are charged.
 */
@Injectable()
export class PriceCalculatorService {
  private readonly commissionRate: number;

  constructor(
    private readonly carsService: CarsService,
    private readonly configService: ConfigService,
  ) {
    this.commissionRate = Number(
      this.configService.get<string>('COMMISSION_RATE', String(DEFAULT_COMMISSION_RATE)),
    );
  }

  private round2(value: number): number {
    return Math.round(value * 100) / 100;
  }

  async calculateRentalPrice(carId: string, days: number): Promise<IPriceBreakdown> {
    if (!Number.isInteger(days) || days <= 0) {
      throw new BadRequestException('`days` must be a positive integer');
    }

    const car = await this.carsService.findOne(carId);
    const dailyPrice = parseFloat(car.dailyPrice);

    const subtotal = this.round2(dailyPrice * days);
    // Commission rounded to 2 decimals (currency precision). The plan's
    // 1-decimal rounding is intentionally tightened to match DECIMAL(10,2).
    const commission = this.round2(subtotal * this.commissionRate);
    const total = this.round2(subtotal + commission);

    return {
      carId,
      days,
      dailyPrice,
      subtotal,
      commission,
      total,
      currency: this.configService.get<string>('STRIPE_CURRENCY', 'usd'),
    };
  }
}
