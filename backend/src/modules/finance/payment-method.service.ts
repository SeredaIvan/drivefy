import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ISavedCard } from '@common/types';
import { User } from '../../models/user.model';
import { UserPaymentMethod } from '../../models/user-payment-method.model';
import { StripeService } from '../stripe/stripe.service';

@Injectable()
export class PaymentMethodService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,
    @InjectModel(UserPaymentMethod)
    private readonly paymentMethodModel: typeof UserPaymentMethod,
    private readonly stripeService: StripeService,
  ) {}

  private async getCustomerId(userId: number): Promise<string | null> {
    const user = await this.userModel.findByPk(userId);
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }
    return user.stripeCustomerId ?? null;
  }

  async listForUser(userId: number): Promise<ISavedCard[]> {
    const customerId = await this.getCustomerId(userId);
    if (!customerId) return [];

    const customer = await this.stripeService.getCustomer(customerId);
    const defaultRef = customer?.invoice_settings?.default_payment_method ?? null;
    const defaultId = typeof defaultRef === 'string' ? defaultRef : (defaultRef?.id ?? null);

    const methods = await this.stripeService.listCustomerPaymentMethods(customerId);

    return methods
      .filter((pm) => pm.card)
      .map((pm) => ({
        id: pm.id,
        brand: pm.card!.brand,
        last4: pm.card!.last4,
        expMonth: pm.card!.exp_month,
        expYear: pm.card!.exp_year,
        isDefault: pm.id === defaultId,
      }));
  }

  /** Verifies the payment method belongs to the user's Stripe customer. */
  private async assertOwnership(customerId: string, paymentMethodId: string): Promise<void> {
    const methods = await this.stripeService.listCustomerPaymentMethods(customerId);
    if (!methods.some((pm) => pm.id === paymentMethodId)) {
      throw new ForbiddenException('This payment method does not belong to you');
    }
  }

  async remove(userId: number, paymentMethodId: string): Promise<{ success: true }> {
    const customerId = await this.getCustomerId(userId);
    if (!customerId) {
      throw new NotFoundException('No Stripe customer for this user');
    }
    await this.assertOwnership(customerId, paymentMethodId);
    await this.stripeService.detachPaymentMethod(paymentMethodId);
    await this.paymentMethodModel.destroy({ where: { stripePaymentMethodId: paymentMethodId } });
    return { success: true };
  }

  async setDefault(userId: number, paymentMethodId: string): Promise<{ success: true }> {
    const customerId = await this.getCustomerId(userId);
    if (!customerId) {
      throw new NotFoundException('No Stripe customer for this user');
    }
    await this.assertOwnership(customerId, paymentMethodId);
    await this.stripeService.client.customers.update(customerId, {
      invoice_settings: { default_payment_method: paymentMethodId },
    });
    return { success: true };
  }
}
