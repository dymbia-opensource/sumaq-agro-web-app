import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { AgroclimaticAlert } from '../../domain/model/entities/agroclimatic-alert.entity';
import {
  AgroclimaticAlertResource,
  AgroclimaticAlertsResponse,
} from '../responses/agroclimatic-alert.response';

/**
 * Maps agroclimatic alert resources from the API to domain entities.
 */
export class AgroclimaticAlertAssembler implements BaseAssembler<
  AgroclimaticAlert,
  AgroclimaticAlertResource,
  AgroclimaticAlertsResponse
> {
  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource(resource: AgroclimaticAlertResource): AgroclimaticAlert {
    return new AgroclimaticAlert({
      id: resource.id,
      title: resource.title,
      description: resource.description,
      severity: resource.severity,
      region: resource.region,
      issuedAt: resource.issuedAt,
      source: resource.source,
    });
  }
  /**
   * Converts a domain entity to a resource.
   * @param entity - The entity to convert.
   * @returns The converted resource.
   */
  toResourceFromEntity(entity: AgroclimaticAlert): AgroclimaticAlertResource {
    return {
      id: entity.id as number,
      title: entity.title,
      description: entity.description,
      severity: entity.severity,
      region: entity.region,
      issuedAt: entity.issuedAt,
      source: entity.source,
    };
  }
  /**
   * Converts a response envelope into a collection of domain entities.
   * @param response - Response payload returned by the API.
   * @returns Array of mapped domain entities.
   */
  toEntitiesFromResponse(response: AgroclimaticAlertsResponse): AgroclimaticAlert[] {
    return response.alerts.map((r) => this.toEntityFromResource(r));
  }
}
