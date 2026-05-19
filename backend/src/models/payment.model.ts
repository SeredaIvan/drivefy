import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Rental } from './rental.model';
import { PickupPoint } from './pickup-point.model';
import { PaymentEnum } from '../enums/payment-enum.enum';
import { PaymentAttributes, PaymentCreationAttributes } from '../database/types/payment.types';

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
    type: DataType.ENUM(...Object.values(PaymentEnum)),
    allowNull: false,
  })
  method: PaymentEnum;
}
