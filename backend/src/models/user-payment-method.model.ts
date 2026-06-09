import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { User } from './user.model';
import {
  UserPaymentMethodAttributes,
  UserPaymentMethodCreationAttributes,
} from '../database/types/user-payment-method.types';

@Table({ tableName: 'user_payment_methods', timestamps: true })
export class UserPaymentMethod
  extends Model<UserPaymentMethodAttributes, UserPaymentMethodCreationAttributes>
  implements UserPaymentMethodAttributes
{
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  stripeCustomerId: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  stripePaymentMethodId: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  brand: string;

  @Column({
    type: DataType.STRING(4),
    allowNull: false,
  })
  last4: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  expMonth: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  expYear: number;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  isDefault: boolean;
}
