import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

// Under `module: commonjs` the stripe types are exposed via `export = StripeConstructor`,
// so the `Stripe.Customer`-style namespace types are not reachable. We rely on inference
// for return types and use the instance type for the client.
type StripeClient = InstanceType<typeof Stripe>;

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private readonly stripe: StripeClient;
  readonly currency: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!apiKey) {
      this.logger.error('STRIPE_SECRET_KEY is not set. Stripe features will fail.');
    }
    // Omitting apiVersion uses the account's default pinned version.
    this.stripe = new Stripe(apiKey ?? 'sk_test_missing');
    this.currency = this.configService.get<string>('STRIPE_CURRENCY', 'usd');
  }

  /** Raw SDK client, used by the webhook/intent layers. */
  get client(): StripeClient {
    return this.stripe;
  }

  async createCustomer(params: {
    email: string;
    name?: string;
    metadata?: Record<string, string>;
  }) {
    return this.stripe.customers.create({
      email: params.email,
      name: params.name,
      metadata: params.metadata,
    });
  }

  /** Attaches a PaymentMethod to a customer and optionally sets it as the default. */
  async attachPaymentMethod(customerId: string, paymentMethodId: string, makeDefault = false) {
    const paymentMethod = await this.stripe.paymentMethods.attach(paymentMethodId, {
      customer: customerId,
    });

    if (makeDefault) {
      await this.stripe.customers.update(customerId, {
        invoice_settings: { default_payment_method: paymentMethodId },
      });
    }

    return paymentMethod;
  }

  async detachPaymentMethod(paymentMethodId: string) {
    return this.stripe.paymentMethods.detach(paymentMethodId);
  }

  async listCustomerPaymentMethods(customerId: string) {
    const result = await this.stripe.paymentMethods.list({
      customer: customerId,
      type: 'card',
    });
    return result.data;
  }

  /**
   * Creates a PaymentIntent. `amount` must be in the smallest currency unit
   * (cents) — the caller is responsible for the *100 conversion.
   */
  async createPaymentIntent(params: {
    amount: number;
    metadata: Record<string, string>;
    customerId?: string;
    currency?: string;
  }) {
    return this.stripe.paymentIntents.create({
      amount: params.amount,
      currency: params.currency ?? this.currency,
      customer: params.customerId,
      metadata: params.metadata,
      automatic_payment_methods: { enabled: true },
      // Save the card to the customer for reuse on future bookings.
      setup_future_usage: params.customerId ? 'off_session' : undefined,
    });
  }

  /** Retrieves a customer (non-deleted). Returns null if missing or deleted. */
  async getCustomer(customerId: string) {
    const customer = await this.stripe.customers.retrieve(customerId);
    return customer.deleted ? null : customer;
  }

  /** Verifies a webhook signature and returns the parsed event. Throws on invalid signature. */
  constructEvent(payload: Buffer, signature: string) {
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET');
    if (!webhookSecret) {
      throw new InternalServerErrorException('STRIPE_WEBHOOK_SECRET is not configured');
    }
    return this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  }
}

// Inferred from the SDK so consumers don't have to reach into the (unreachable
// under commonjs) `Stripe.*` namespace types.
export type StripeEvent = ReturnType<StripeService['constructEvent']>;
