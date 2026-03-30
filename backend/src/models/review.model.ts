import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { Client } from './client.model';
import { Car } from './car.model';
import { ReviewAttributes, ReviewCreationAttributes } from '../database/types/review.types';

@Table({ tableName: 'reviews' })
export class Review extends Model<ReviewAttributes, ReviewCreationAttributes> implements ReviewAttributes {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @ForeignKey(() => Client)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  clientId: number;

  @BelongsTo(() => Client)
  client: Client;

  @ForeignKey(() => Car)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  carId: string;

  @BelongsTo(() => Car)
  car: Car;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  rating: number;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  comment: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  date: Date;
}
