import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Payment } from '../../models/payment.model';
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
import { PaymentEnum } from '../../enums/payment-enum.enum';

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
  ) {}

  async findAll(): Promise<Payment[]> {
    return this.paymentModel.findAll({ include: { all: true } });
  }

  async findOne(id: number): Promise<Payment> {
    const payment = await this.paymentModel.findByPk(id, { include: { all: true } });
    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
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
