import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Payment } from '../../models/payment.model';
import { RentalModule } from '../rentals/rental.module';
import { StripeWebhookController } from './stripe-webhook.controller';
import { StripeWebhookService } from './stripe-webhook.service';

@Module({
  imports: [SequelizeModule.forFeature([Payment]), RentalModule],
  controllers: [StripeWebhookController],
  providers: [StripeWebhookService],
})
export class WebhookModule {}
