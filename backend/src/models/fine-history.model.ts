import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  CreatedAt,
} from 'sequelize-typescript';
import { FineHistoryAction } from '@common/enums';
import { Fine } from './fine.model';
import { Rental } from './rental.model';
import { User } from './user.model';
import {
  FineHistoryAttributes,
  FineHistoryCreationAttributes,
  FineChange,
} from '../database/types/fine-history.types';

@Table({ tableName: 'fine_history', timestamps: true, updatedAt: false })
export class FineHistory
  extends Model<FineHistoryAttributes, FineHistoryCreationAttributes>
  implements FineHistoryAttributes
{
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @ForeignKey(() => Fine)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    field: 'fine_id',
  })
  fineId: number | null;

  @BelongsTo(() => Fine)
  fine: Fine;

  @ForeignKey(() => Rental)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    field: 'rental_id',
  })
  rentalId: number;

  @BelongsTo(() => Rental)
  rental: Rental;

  @Column({
    type: DataType.ENUM(...Object.values(FineHistoryAction)),
    allowNull: false,
  })
  action: FineHistoryAction;

  @Column({
    type: DataType.JSONB,
    allowNull: true,
  })
  changes: Record<string, FineChange> | null;

  @ForeignKey(() => User)
  @Column({
    type: DataType.INTEGER,
    allowNull: true,
    field: 'changed_by_id',
  })
  changedById: number | null;

  @BelongsTo(() => User)
  changedBy: User;

  @CreatedAt
  @Column({ field: 'created_at' })
  createdAt: Date;
}
