import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Rental } from './rental.model';
import { PickupPoint } from './pickup-point.model';
import { PaymentEnum } from '../enums/payment-enum.enum';
import { PaymentAttributes, PaymentCreationAttributes } from '../database/types/payment.types';
import { IPaymentDetails } from '@common/types';

@Table({ tableName: 'payments' })
export class Payment
  extends Model<PaymentAttributes, PaymentCreationAttributes>
  implements PaymentAttributes
{
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @ForeignKey(() => Rental)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  rentalId: number;

  @BelongsTo(() => Rental)
  rental: Rental;

  @ForeignKey(() => PickupPoint)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  pickupPointId: number;

  @BelongsTo(() => PickupPoint)
  pickupPoint: PickupPoint;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  payment_date: Date;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  amount: string;

  @Column({
    type: DataType.STRING(3),
    allowNull: false,
    defaultValue: 'UAH',
  })
  currency: string;

  @Column({
    type: DataType.ENUM(...Object.values(PaymentEnum)),
    allowNull: false,
  })
  method: PaymentEnum;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    defaultValue: 'pending',
  })
  status: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  externalId: string;

  @Column({
    type: DataType.STRING,
    allowNull: true,
    unique: true,
  })
  orderId: string;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  paymentDetails: IPaymentDetails;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  description: string;
}
