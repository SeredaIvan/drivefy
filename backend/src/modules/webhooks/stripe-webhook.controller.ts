import {
  BadRequestException,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  Req,
  RawBodyRequest,
} from '@nestjs/common';
import { ApiExcludeEndpoint } from '@nestjs/swagger';
import { Request } from 'express';
import { StripeService } from '../stripe/stripe.service';
import { StripeWebhookService } from './stripe-webhook.service';

@Controller('webhooks')
export class StripeWebhookController {
  private readonly logger = new Logger(StripeWebhookController.name);

  constructor(
    private readonly stripeService: StripeService,
    private readonly webhookService: StripeWebhookService,
  ) {}

  /**
   * Stripe webhook receiver. Uses the raw request body (enabled via rawBody in main.ts)
   * to verify the signature. No @Body() DTO is used so the global ValidationPipe does
   * not interfere with Stripe's payload. Responds 200 immediately to avoid retries.
   */
  @Post('stripe')
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  async handleStripe(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    if (!req.rawBody) {
      throw new BadRequestException('Missing raw body for webhook verification');
    }

    let event;
    try {
      event = this.stripeService.constructEvent(req.rawBody, signature);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'unknown error';
      this.logger.error(`Webhook signature verification failed: ${message}`);
      throw new BadRequestException(`Webhook Error: ${message}`);
    }

    try {
      await this.webhookService.handleEvent(event);
    } catch (err) {
      // Log but still acknowledge — re-processing is guarded by idempotency.
      const message = err instanceof Error ? err.message : 'unknown error';
      this.logger.error(`Error handling webhook ${event.type}: ${message}`);
    }

    return { received: true };
  }
}
