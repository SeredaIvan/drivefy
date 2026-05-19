import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { User } from './user.model';
import { Car } from './car.model';
import { Rental } from './rental.model';
import { ReviewAttributes, ReviewCreationAttributes } from '../database/types/review.types';

@Table({ tableName: 'reviews' })
export class Review
  extends Model<ReviewAttributes, ReviewCreationAttributes>
  implements ReviewAttributes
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
  createdBy: number;

  @BelongsTo(() => User, 'createdBy')
  author: User;

  @ForeignKey(() => Car)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  carId: string;

  @BelongsTo(() => Car)
  car: Car;

  @ForeignKey(() => Rental)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  rentalId: number;

  @BelongsTo(() => Rental)
  rental: Rental;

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
