import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Payment } from '../../models/payment.model';
import { User } from '../../models/user.model';
import { Rental } from '../../models/rental.model';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsInt,
  IsString,
  IsNumberString,
  IsEnum,
  IsDateString,
  IsOptional,
} from 'class-validator';
import { PaymentEnum, PaymentStatus } from '@common/enums';
import { IPriceBreakdown } from '@common/types';
import { StripeService } from '../stripe/stripe.service';
import { PriceCalculatorService } from '../fleet/price-calculator.service';
import { CarsService } from '../fleet/cars.service';
import { CreateIntentDto } from './dto/create-intent.dto';

export interface ICreateIntentResult extends Omit<
  IPriceBreakdown,
  'carId' | 'days' | 'dailyPrice'
> {
  clientSecret: string;
  paymentId: number;
}

export class CreatePaymentDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  @IsNotEmpty()
  rentalId: number;

  @ApiPropertyOptional({ example: 1 })
  @IsInt()
  @IsOptional()
  pickupPointId?: number;

  @ApiProperty({ example: '2023-04-07' })
  @IsDateString()
  @IsNotEmpty()
  payment_date: string;

  @ApiProperty({ example: '1500.00' })
  @IsNumberString()
  @IsNotEmpty()
  amount: string;

  @ApiProperty({ example: 'UAH' })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiProperty({ enum: PaymentEnum, example: PaymentEnum.CARD })
  @IsEnum(PaymentEnum)
  @IsNotEmpty()
  method: PaymentEnum;

  @ApiProperty({ example: 'pending' })
  @IsString()
  @IsOptional()
  status?: string;

  @ApiProperty({ example: 'liqpay_12345' })
  @IsString()
  @IsOptional()
  externalId?: string;

  @ApiProperty({ example: 'order_123' })
  @IsString()
  @IsOptional()
  orderId?: string;

  @ApiProperty({ example: 'Rental payment' })
  @IsString()
  @IsOptional()
  description?: string;
}

@Injectable()
export class PaymentService {
  constructor(
    @InjectModel(Payment)
    private paymentModel: typeof Payment,
    @InjectModel(User)
    private userModel: typeof User,
    @InjectModel(Rental)
    private rentalModel: typeof Rental,
    private readonly stripeService: StripeService,
    private readonly priceCalculator: PriceCalculatorService,
    private readonly carsService: CarsService,
  ) {}

  /** Inclusive day count, matching the frontend booking logic. */
  private diffDays(startDate: string, endDate: string): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      throw new BadRequestException('Invalid start or end date');
    }
    const startDay = Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate());
    const endDay = Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), end.getUTCDate());
    const days = Math.floor((endDay - startDay) / 86_400_000) + 1;
    if (days <= 0) {
      throw new BadRequestException('End date must be on or after start date');
    }
    return days;
  }

  /** Reuses the user's Stripe customer or creates one, persisting the id on the user. */
  async getOrCreateStripeCustomer(userId: number): Promise<string> {
    const user = await this.userModel.findByPk(userId);
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    if (user.stripeCustomerId) {
      return user.stripeCustomerId;
    }
    const customer = await this.stripeService.createCustomer({
      email: user.email,
      name: `${user.name} ${user.surname}`.trim(),
      metadata: { userId: String(user.id) },
    });
    await user.update({ stripeCustomerId: customer.id });
    return customer.id;
  }

  /**
   * Creates a Stripe PaymentIntent and a matching pending Payment row.
   * The rental itself is NOT created here — it is created asynchronously by the
   * webhook once Stripe confirms the payment succeeded.
   */
  async createIntent(userId: number, dto: CreateIntentDto): Promise<ICreateIntentResult> {
    // Two flows:
    //  - rentalId set  → paying for an existing confirmed reservation (manual-confirmation cars).
    //  - rentalId unset → standard direct booking; the webhook creates the rental.
    let carId = dto.carId;
    let startDate = dto.startDate;
    let endDate = dto.endDate;

    if (dto.rentalId) {
      const rental = await this.rentalModel.findByPk(dto.rentalId);
      if (!rental) {
        throw new NotFoundException(`Rental with ID ${dto.rentalId} not found`);
      }
      if (rental.clientId !== userId) {
        throw new BadRequestException('Ця бронь належить іншому користувачу');
      }
      if (rental.isPaid) {
        throw new BadRequestException('Цю бронь вже оплачено');
      }
      if (rental.needsConfirmation && !rental.isConfirmed) {
        throw new BadRequestException('Бронь ще не підтверджена компанією');
      }
      carId = rental.carId;
      startDate = new Date(rental.start_date).toISOString();
      endDate = new Date(rental.end_date).toISOString();
    }

    const days = this.diffDays(startDate, endDate);

    // Availability is date-based, not status-based: a RENTED car can still be
    // booked for free future dates. Exclude the reservation itself when re-checking.
    await this.carsService.assertDatesBookable(carId, startDate, endDate, dto.rentalId);

    const breakdown = await this.priceCalculator.calculateRentalPrice(carId, days);
    const customerId = await this.getOrCreateStripeCustomer(userId);

    const payment = await this.paymentModel.create({
      userId,
      rentalId: dto.rentalId,
      pickupPointId: dto.pickupPointId,
      payment_date: new Date(),
      amount: breakdown.total.toFixed(2),
      currency: breakdown.currency.toUpperCase(),
      method: PaymentEnum.CARD,
      status: PaymentStatus.PENDING,
      subtotalAmount: breakdown.subtotal.toFixed(2),
      commissionAmount: breakdown.commission.toFixed(2),
      totalAmount: breakdown.total.toFixed(2),
      description: `Rental payment for car ${carId} (${days} day(s))`,
    });

    const intent = await this.stripeService.createPaymentIntent({
      // Stripe expects the amount in the smallest currency unit (cents).
      amount: Math.round(breakdown.total * 100),
      currency: breakdown.currency,
      customerId,
      metadata: {
        paymentId: String(payment.id),
        carId,
        userId: String(userId),
        startDate,
        endDate,
        pickupPointId: dto.pickupPointId != null ? String(dto.pickupPointId) : '',
        rentalId: dto.rentalId != null ? String(dto.rentalId) : '',
      },
    });

    await payment.update({ stripePaymentIntentId: intent.id });

    if (!intent.client_secret) {
      throw new BadRequestException('Stripe did not return a client secret');
    }

    return {
      clientSecret: intent.client_secret,
      paymentId: payment.id,
      subtotal: breakdown.subtotal,
      commission: breakdown.commission,
      total: breakdown.total,
      currency: breakdown.currency,
    };
  }

  async findAll(): Promise<Payment[]> {
    return this.paymentModel.findAll({ include: { all: true } });
  }

  /** Transaction history for the given user, newest first. */
  async findMy(userId: number): Promise<Payment[]> {
    return this.paymentModel.findAll({
      where: { userId },
      include: { all: true },
      order: [['id', 'DESC']],
    });
  }

  async findOne(id: number): Promise<Payment> {
    const payment = await this.paymentModel.findByPk(id, { include: { all: true } });
    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }
    return payment;
  }

  async findByIntent(intentId: string): Promise<Payment> {
    const payment = await this.paymentModel.findOne({
      where: { stripePaymentIntentId: intentId },
      include: { all: true },
    });
    if (!payment) {
      throw new NotFoundException(`Payment for intent ${intentId} not found`);
    }
    return payment;
  }

  async create(dto: CreatePaymentDto): Promise<Payment> {
    return this.paymentModel.create(dto as any);
  }

  async update(id: number, dto: Partial<CreatePaymentDto>): Promise<Payment> {
    const payment = await this.findOne(id);
    return payment.update(dto as any);
  }

  async remove(id: number): Promise<void> {
    const payment = await this.findOne(id);
    await payment.destroy();
  }
}
