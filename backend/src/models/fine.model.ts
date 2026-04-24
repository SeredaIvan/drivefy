import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Rental } from './rental.model';
import { FineAttributes, FineCreationAttributes } from '../database/types/fine.types';

@Table({ tableName: 'fines' })
export class Fine extends Model<FineAttributes, FineCreationAttributes> implements FineAttributes {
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

  @Column({
    type: DataType.TEXT,
    allowNull: false,
  })
  description: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  amount: string;
}
