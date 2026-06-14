import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { ExpenseCategory } from '@common/enums';
import { Car } from './car.model';
import { Rental } from './rental.model';
import { User } from './user.model';
import { ExpenseAttributes, ExpenseCreationAttributes } from '../database/types/expense.types';

@Table({ tableName: 'expenses' })
export class Expense
  extends Model<ExpenseAttributes, ExpenseCreationAttributes>
  implements ExpenseAttributes
{
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @ForeignKey(() => Car)
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  carId: string;

  @BelongsTo(() => Car)
  car: Car;

  // Set for expenses logged against a specific rental (e.g. fuel at handover).
  @ForeignKey(() => Rental)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
  })
  rentalId: number | null;

  @BelongsTo(() => Rental)
  rental: Rental;

  @Column({
    type: DataType.ENUM(...Object.values(ExpenseCategory)),
    allowNull: false,
  })
  category: ExpenseCategory;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description: string | null;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  amount: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  date: Date;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    field: 'created_by',
  })
  createdBy: number | null;

  @BelongsTo(() => User, 'createdBy')
  author: User;
}
