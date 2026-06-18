import { Table, Column, Model, DataType, HasMany } from 'sequelize-typescript';
import { PayoutMethod } from '@common/enums';
import { CompanyAttributes, CompanyCreationAttributes } from '../database/types';
import { Car } from './car.model';
import { PickupPoint } from './pickup-point.model';

@Table({ tableName: 'companies' })
export class Company
  extends Model<CompanyAttributes, CompanyCreationAttributes>
  implements CompanyAttributes
{
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
  })
  name: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  logoUrl: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  address: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  phone: string;

  @Column({
    type: DataType.STRING(180),
    allowNull: true,
  })
  email: string;

  // --- Manual payout details (no Stripe Connect) ---

  @Column({
    type: DataType.STRING(8),
    field: 'payout_method',
    allowNull: true,
  })
  payoutMethod: PayoutMethod;

  @Column({
    type: DataType.STRING(32),
    field: 'payout_card_number',
    allowNull: true,
  })
  payoutCardNumber: string;

  @Column({
    type: DataType.STRING(34),
    field: 'payout_iban',
    allowNull: true,
  })
  payoutIban: string;

  @Column({
    type: DataType.STRING(255),
    field: 'payout_card_holder',
    allowNull: true,
  })
  payoutCardHolder: string;

  @Column(DataType.VIRTUAL)
  carsCount: number;

  @HasMany(() => Car)
  cars: Car[];

  @HasMany(() => PickupPoint)
  pickupPoints: PickupPoint[];
}
