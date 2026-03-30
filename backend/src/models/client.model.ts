import { Table, Column, Model, DataType, ForeignKey, BelongsTo, HasMany } from 'sequelize-typescript';
import { User } from './user.model';
import { Rent } from './rent.model';
import { Review } from './review.model';
import { ClientAttributes, ClientCreationAttributes } from '../database/types/client.types';

@Table({ tableName: 'clients' })
export class Client extends Model<ClientAttributes, ClientCreationAttributes> implements ClientAttributes {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  first_name: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
  })
  last_name: string;

  @Column({
    type: DataType.STRING(20),
    unique: true,
    allowNull: false,
  })
  phone: string;

  @Column({
    type: DataType.STRING(100),
    unique: true,
    allowNull: false,
  })
  email: string;

  @Column({
    type: DataType.STRING(50),
    unique: true,
    allowNull: false,
  })
  driver_license_number: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  registration_date: Date;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  userId: number;

  @BelongsTo(() => User)
  user: User;

  @HasMany(() => Rent)
  rents: Rent[];

  @HasMany(() => Review)
  reviews: Review[];
}
