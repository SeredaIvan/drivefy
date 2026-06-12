import { RentalStatus } from '@common/enums';
import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
} from 'sequelize-typescript';
import { User } from './user.model';
import { Car } from './car.model';

import { Fine } from './fine.model';
import { Payment } from './payment.model';
import { Review } from './review.model';
import { RentalAttributes, RentalCreationAttributes } from '../database/types/rental.types';

@Table({ tableName: 'rentals' })
export class Rental
  extends Model<RentalAttributes, RentalCreationAttributes>
  implements RentalAttributes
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
  clientId: number;

  @BelongsTo(() => User, 'clientId')
  client: User;

  @ForeignKey(() => Car)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  carId: string;

  @BelongsTo(() => Car)
  car: Car;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  employeeId: number;

  @BelongsTo(() => User, 'employeeId')
  employee: User;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  start_date: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  end_date: Date;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  total_amount: string;

  @Column({
    type: DataType.ENUM(...Object.values(RentalStatus)),
    allowNull: false,
  })
  status: RentalStatus;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
    allowNull: false,
  })
  isPaid: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
    allowNull: false,
    field: 'needs_confirmation',
  })
  needsConfirmation: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
    allowNull: false,
    field: 'is_confirmed',
  })
  isConfirmed: boolean;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'issued_at',
  })
  issuedAt: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'returned_at',
  })
  returnedAt: Date;

  @Column({
    type: DataType.TEXT,
    field: 'qr_code',
    allowNull: true,
  })
  qrCode: string;

  @HasMany(() => Fine)
  fines: Fine[];

  @HasMany(() => Payment)
  payments: Payment[];

  @HasMany(() => Review)
  reviews: Review[];
}
