export enum UserRole {
  CLIENT = 'client',
  EMPLOYEE = 'employee',
  ADMIN = 'admin',
  OWNER = 'owner',
  GUEST = 'guest',
}

export enum CarStatus {
  AVAILABLE = 'available',
  RENTED = 'rented',
  MAINTENANCE = 'maintenance',
  UNAVAILABLE = 'unavailable',
}

export enum RentalStatus {
  PENDING = 'pending',
  AWAITING_PICKUP = 'awaiting_pickup',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum FineHistoryAction {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
}

export enum PaymentStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILURE = 'failure',
  REVERSED = 'reversed',
  REFUNDED = 'refunded',
}

export enum PaymentEnum {
  CARD = 'card',
  CASH = 'cash',
  TRANSFER = 'transfer',
}

export enum PaymentType {
  RENT = 'rent',
  FINE = 'fine',
  DAMAGE = 'damage',
}

export enum DisabledRangeType {
  RENTAL = 'rental',
  MAINTENANCE = 'maintenance',
  INSURANCE = 'insurance',
}

export enum ExpenseCategory {
  FUEL = 'fuel',
  MAINTENANCE = 'maintenance',
  INSURANCE = 'insurance',
  OTHER = 'other',
}

export enum PayoutMethod {
  CARD = 'card',
  IBAN = 'iban',
}
