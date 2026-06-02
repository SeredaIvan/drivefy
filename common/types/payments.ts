export enum PaymentMethod {
  CARD = 'card',
  CASH = 'cash',
  TRANSFER = 'transfer',
}

export enum PaymentStatus {
  PENDING = 'pending',
  SUCCESS = 'success',
  FAILURE = 'failure',
  REVERSED = 'reversed',
  REFUNDED = 'refunded',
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

export interface IPayment {
  id: number;
  rentalId: number;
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
  createdAt: string;
  updatedAt: string;
}
