import { BaseAssembler } from '../../../shared/infrastructure/base-assembler';
import { PestReport } from '../../domain/model/entities/pest-report.entity';
import { PestReportResource, PestReportsResponse } from '../responses/pest-report.response';

/**
 * Maps pest report resources from the API to domain entities.
 */
export class PestReportAssembler implements BaseAssembler<
  PestReport,
  PestReportResource,
  PestReportsResponse
> {
  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource(resource: PestReportResource, plotName = resource.plotName): PestReport {
    return new PestReport({
      id: resource.id,
      plotId: resource.plotId,
      plotName,
      reporterId: resource.reporterId,
      description: resource.description,
      severity: resource.severity,
      status: resource.status,
      photo: resource.photo,
      clientSyncId: resource.clientSyncId,
    });
  }
  /**
   * Converts a domain entity to a resource.
   * @param entity - The entity to convert.
   * @returns The converted resource.
   */
  toResourceFromEntity(entity: PestReport): PestReportResource {
    return {
      id: entity.id as number,
      plotId: entity.plotId,
      plotName: entity.plotName,
      reporterId: entity.reporterId,
      description: entity.description,
      severity: entity.severity,
      status: entity.status,
      photo: entity.photo,
      clientSyncId: entity.clientSyncId,
    };
  }
  /**
   * Converts a response envelope into a collection of domain entities.
   * @param response - Response payload returned by the API.
   * @returns Array of mapped domain entities.
   */
  toEntitiesFromResponse(response: PestReportsResponse): PestReport[] {
    return response.reports.map((r) => this.toEntityFromResource(r));
  }
}
