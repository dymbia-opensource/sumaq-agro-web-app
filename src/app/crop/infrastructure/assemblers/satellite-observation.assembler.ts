import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { RequestSatelliteObservationImportCommand } from '../../domain/model/commands/request-satellite-observation-import.command';
import { RequestSatelliteObservationImportRequest } from '../requests/request-satellite-observation-import.request';
import { SatelliteObservation } from '../../domain/model/entities/satellite-observation.entity';
import {
  SatelliteObservationResource,
  SatelliteObservationsResponse,
} from '../responses/satellite-observation.response';

/**
 * Maps satellite observation resources from the API to domain entities.
 */
export class SatelliteObservationAssembler implements BaseAssembler<
  SatelliteObservation,
  SatelliteObservationResource,
  SatelliteObservationsResponse
> {
  toRequestFromCommand(
    command: RequestSatelliteObservationImportCommand,
  ): RequestSatelliteObservationImportRequest {
    return { plotId: command.plotId, mode: 'LATEST' };
  }

  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource(resource: SatelliteObservationResource): SatelliteObservation {
    return new SatelliteObservation({
      id: resource.id,
      plotId: resource.plotId,
      date: resource.capturedAt,
      source: resource.source,
      ndviMean: resource.ndviMean,
      ndwiMean: resource.ndwiMean,
      surfaceTempKelvin: resource.surfaceTempKelvin,
      cloudCoveragePercent: resource.cloudCoveragePercent,
    });
  }
  /**
   * Converts a domain entity to a resource.
   * @param entity - The entity to convert.
   * @returns The converted resource.
   */
  toResourceFromEntity(entity: SatelliteObservation): SatelliteObservationResource {
    return {
      id: entity.id as number,
      plotId: entity.plotId,
      capturedAt: entity.date,
      source: entity.source,
      ndviMean: entity.ndviMean,
      ndwiMean: entity.ndwiMean,
      surfaceTempKelvin: entity.surfaceTempKelvin,
      cloudCoveragePercent: entity.cloudCoveragePercent,
    };
  }
  /**
   * Converts a response envelope into a collection of domain entities.
   * @param response - Response payload returned by the API.
   * @returns Array of mapped domain entities.
   */
  toEntitiesFromResponse(response: SatelliteObservationsResponse): SatelliteObservation[] {
    return response.observations.map((r) => this.toEntityFromResource(r));
  }
}
