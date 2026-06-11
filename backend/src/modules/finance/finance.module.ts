import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { Payment } from '../../models/payment.model';
import { User } from '../../models/user.model';
import { Rental } from '../../models/rental.model';
import { UserPaymentMethod } from '../../models/user-payment-method.model';
import { PaymentService } from './payment.service';
import { PaymentMethodService } from './payment-method.service';
import { PaymentController } from './payment.controller';
import { FleetModule } from '../fleet/fleet.module';

@Module({
  imports: [SequelizeModule.forFeature([Payment, User, Rental, UserPaymentMethod]), FleetModule],
  providers: [PaymentService, PaymentMethodService],
  controllers: [PaymentController],
  exports: [PaymentService],
})
export class FinanceModule {}
