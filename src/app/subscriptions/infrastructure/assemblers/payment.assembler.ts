import { Money } from '../../../shared/domain/model/money';
import { Payment } from '../../domain/model/entities/payment.entity';
import { PaymentResource } from '../responses/payment.response';

/**
 * Maps payment resources from the API to domain entities.
 */
export class PaymentAssembler {
  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource = (resource: PaymentResource): Payment =>
    new Payment({
      reference: resource.reference,
      planCode: resource.planCode,
      amount: new Money(resource.amount, resource.currency),
      status: resource.status,
      attemptedAt: new Date(resource.attemptedAt),
    });
}
