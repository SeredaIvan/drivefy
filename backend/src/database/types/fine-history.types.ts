import { Optional } from 'sequelize';
import { FineHistoryAction } from '@common/enums';

export interface FineChange {
  before?: unknown;
  after?: unknown;
}

export interface FineHistoryAttributes {
  id: number;
  fineId?: number | null;
  rentalId: number;
  action: FineHistoryAction;
  changes?: Record<string, FineChange> | null;
  changedById?: number | null;
  createdAt?: Date;
}

export interface FineHistoryCreationAttributes extends Optional<
  FineHistoryAttributes,
  'id' | 'fineId' | 'changes' | 'changedById' | 'createdAt'
> {}
