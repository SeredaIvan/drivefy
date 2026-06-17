import { UserRole } from '@common/enums';
import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
  BelongsToMany,
} from 'sequelize-typescript';
import { UserAttributes, UserCreationAttributes } from '../database/types/user.types';
import { PickupPoint } from './pickup-point.model';
import { Company } from './company.model';

import { Rental } from './rental.model';
import { Review } from './review.model';
import { Car } from './car.model';
import { Favorite } from './favorite.model';
import { UserPaymentMethod } from './user-payment-method.model';

@Table({ tableName: 'users', timestamps: false })
export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  surname: string;

  @Column({
    type: DataType.STRING(180),
    unique: true,
    allowNull: false,
  })
  email: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  phone: string;

  @Column({
    type: DataType.ENUM(...Object.values(UserRole)),
    allowNull: false,
    defaultValue: UserRole.CLIENT,
  })
  role: UserRole;

  @ForeignKey(() => PickupPoint)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  salonId: number;

  @BelongsTo(() => PickupPoint)
  salon: PickupPoint;

  @ForeignKey(() => Company)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

  @Column({
    type: DataType.STRING(100),
    field: 'driver_licence_number',
    allowNull: true,
  })
  driverLicenceNumber: string;

  @Column({
    type: DataType.DATE,
    field: 'createDate',
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  createDate: Date;

  @Column({
    type: DataType.DATE,
    field: 'updatedDate',
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  updatedDate: Date;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  password: string;

  @Column({
    type: DataType.STRING,
    field: 'stripe_customer_id',
    allowNull: true,
  })
  stripeCustomerId: string;

  @Column({
    type: DataType.STRING(255),
    field: 'avatar_url',
    allowNull: true,
  })
  avatarUrl: string;

  @HasMany(() => Rental, 'clientId')
  rentals: Rental[];

  @HasMany(() => UserPaymentMethod)
  paymentMethods: UserPaymentMethod[];

  @HasMany(() => Rental, 'employeeId')
  managedRentals: Rental[];

  @HasMany(() => Review, 'createdBy')
  reviews: Review[];

  @BelongsToMany(() => Car, () => Favorite)
  favoritedCars: Car[];
}
