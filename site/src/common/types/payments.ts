import { PaymentStatus } from '@common/enums';
export enum PaymentMethod {
  CARD = 'card',
  CASH = 'cash',
  TRANSFER = 'transfer',
}

export interface IPaymentDetails {
  liqpay_order_id?: string;
  payment_id?: string;
  transaction_id?: string;
  sender_card_mask2?: string;
  sender_card_bank?: string;
  sender_card_type?: string;
  status?: string;
  err_code?: string;
  err_description?: string;
  [key: string]: any; // Allow for other fields from different gateways
}

export interface ISavedCard {
  id: string; // Stripe PaymentMethod id
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
}

export interface IPriceBreakdown {
  carId: string;
  days: number;
  dailyPrice: number;
  subtotal: number;
  commission: number;
  total: number;
  currency: string;
}

export interface IPayment {
  id: number;
  rentalId?: number;
  userId?: number;
  pickupPointId?: number;
  payment_date: string;
  amount: string;
  currency: string;
  method: PaymentMethod | string;
  status: PaymentStatus | string;
  externalId?: string;
  orderId?: string;
  paymentDetails?: IPaymentDetails;
  description?: string;
  userPaymentMethodId?: number;
  stripePaymentIntentId?: string;
  stripeChargeId?: string;
  subtotalAmount?: string;
  commissionAmount?: string;
  totalAmount?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}
