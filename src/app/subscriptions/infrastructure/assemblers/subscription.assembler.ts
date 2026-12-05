import { fromApiDate } from '../../../shared/infrastructure/api-date';
import { Subscription } from '../../domain/model/entities/subscription.entity';
import { SubscriptionResource } from '../responses/subscription.response';

/**
 * Maps subscription resources from the API to domain entities.
 */
export class SubscriptionAssembler {
  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource = (resource: SubscriptionResource): Subscription =>
    new Subscription({
      ...resource,
      startDate: fromApiDate(resource.startDate),
      endDate: fromApiDate(resource.endDate),
    });
}
