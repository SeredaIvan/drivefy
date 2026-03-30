import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Rent } from './rent.model';
import { PaymentEnum } from '../enums/payment-enum.enum';
import { PaymentAttributes, PaymentCreationAttributes } from '../database/types/payment.types';

@Table({ tableName: 'payments' })
export class Payment extends Model<PaymentAttributes, PaymentCreationAttributes> implements PaymentAttributes {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @ForeignKey(() => Rent)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  rentId: number;

  @BelongsTo(() => Rent)
  rent: Rent;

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
