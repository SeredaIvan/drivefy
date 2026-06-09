import { Global, Module } from '@nestjs/common';
import { StripeService } from './stripe.service';

/**
 * Global so StripeService can be injected anywhere (finance, rentals, webhook)
 * without re-importing the module everywhere.
 */
@Global()
@Module({
  providers: [StripeService],
  exports: [StripeService],
})
export class StripeModule {}
