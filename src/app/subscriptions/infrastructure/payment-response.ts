import { BillingCycle } from '../domain/model/billing-cycle';
import { PaymentStatus } from '../domain/model/payment-status';
import { PlanCode } from '../domain/model/plan-code';

/**
 * Resource representation of a payment exchanged with the API.
 */
export interface PaymentResource {
  reference: string;
  subscriptionId: number | null;
  planCode: PlanCode;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  status: PaymentStatus;
  attemptedAt: string;
}
