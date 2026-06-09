import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Rental } from './rental.model';
import { PickupPoint } from './pickup-point.model';
import { User } from './user.model';
import { UserPaymentMethod } from './user-payment-method.model';
import { PaymentEnum } from '@common/enums';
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

  // Nullable: a payment intent is created BEFORE the rental exists.
  // The rental is created asynchronously by the Stripe webhook on success.
  @ForeignKey(() => Rental)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  rentalId: number;

  @BelongsTo(() => Rental)
  rental: Rental;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  userId: number;

  @BelongsTo(() => User)
  user: User;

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

  // --- Stripe / pricing breakdown ---

  @ForeignKey(() => UserPaymentMethod)
  @Column({
    type: DataType.INTEGER,
    field: 'user_payment_method_id',
    allowNull: true,
  })
  userPaymentMethodId: number;

  @BelongsTo(() => UserPaymentMethod)
  userPaymentMethod: UserPaymentMethod;

  @Column({
    type: DataType.STRING,
    field: 'stripe_payment_intent_id',
    allowNull: true,
    unique: true,
  })
  stripePaymentIntentId: string;

  @Column({
    type: DataType.STRING,
    field: 'stripe_charge_id',
    allowNull: true,
  })
  stripeChargeId: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    field: 'subtotal_amount',
    allowNull: true,
  })
  subtotalAmount: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    field: 'commission_amount',
    allowNull: true,
  })
  commissionAmount: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    field: 'total_amount',
    allowNull: true,
  })
  totalAmount: string;

  @Column({
    type: DataType.DATE,
    field: 'paid_at',
    allowNull: true,
  })
  paidAt: Date;
}
