import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { PaymentStatus } from '@common/enums';
import { Payment } from '../../models/payment.model';
import { RentalsService } from '../rentals/rentals.service';
import { StripeEvent } from '../stripe/stripe.service';

// Raw PaymentIntent payload carried by the relevant events (derived from the
// inferred event union, so it stays in sync with the SDK).
type StripePaymentIntent = Extract<
  StripeEvent,
  { type: 'payment_intent.succeeded' }
>['data']['object'];

@Injectable()
export class StripeWebhookService {
  private readonly logger = new Logger(StripeWebhookService.name);

  constructor(
    @InjectModel(Payment)
    private readonly paymentModel: typeof Payment,
    private readonly rentalsService: RentalsService,
  ) {}

  async handleEvent(event: StripeEvent): Promise<void> {
    switch (event.type) {
      case 'payment_intent.succeeded':
        await this.handlePaymentSucceeded(event.data.object);
        break;
      case 'payment_intent.payment_failed':
        await this.handlePaymentFailed(event.data.object);
        break;
      default:
        this.logger.debug(`Unhandled Stripe event type: ${event.type}`);
    }
  }

  private async handlePaymentSucceeded(intent: StripePaymentIntent): Promise<void> {
    const payment = await this.paymentModel.findOne({
      where: { stripePaymentIntentId: intent.id },
    });

    if (!payment) {
      this.logger.warn(`No payment found for intent ${intent.id}`);
      return;
    }

    // Idempotency: Stripe may deliver the same event more than once.
    if (payment.status === PaymentStatus.SUCCESS && payment.rentalId) {
      this.logger.debug(`Payment ${payment.id} already fulfilled, skipping`);
      return;
    }

    const meta = intent.metadata ?? {};

    // Manual-confirmation flow: pay-after-confirm transitions an existing
    // reservation. Standard flow: create the rental now.
    const rental = meta.rentalId
      ? await this.rentalsService.fulfilUnpaidReservation(
          Number(meta.rentalId),
          payment.totalAmount ?? payment.amount,
        )
      : await this.rentalsService.createRentalFromPayment({
          carId: meta.carId,
          clientId: Number(meta.userId),
          start_date: meta.startDate,
          end_date: meta.endDate,
          total_amount: payment.totalAmount ?? payment.amount,
        });

    const chargeId =
      typeof intent.latest_charge === 'string'
        ? intent.latest_charge
        : (intent.latest_charge?.id ?? undefined);

    await payment.update({
      status: PaymentStatus.SUCCESS,
      rentalId: rental.id,
      stripeChargeId: chargeId,
      paidAt: new Date(),
    });

    this.logger.log(`Payment ${payment.id} succeeded -> rental ${rental.id} created`);
  }

  private async handlePaymentFailed(intent: StripePaymentIntent): Promise<void> {
    const payment = await this.paymentModel.findOne({
      where: { stripePaymentIntentId: intent.id },
    });
    if (!payment) return;
    await payment.update({ status: PaymentStatus.FAILURE });
    this.logger.warn(`Payment ${payment.id} failed for intent ${intent.id}`);
  }
}
