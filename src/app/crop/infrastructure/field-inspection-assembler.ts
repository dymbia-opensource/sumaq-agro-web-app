import { FieldInspection } from '../domain/model/field-inspection.entity';
import { FieldInspectionResource } from './field-inspection-response';

/**
 * Maps field inspection resources from the API to domain entities.
 */
export class FieldInspectionAssembler {
  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource = (resource: FieldInspectionResource): FieldInspection =>
    new FieldInspection({
      id: resource.id,
      reportId: resource.pestReportId,
      plotId: resource.plotId,
      scheduledAt: resource.scheduledAt,
      notes: resource.findings ?? '',
      status: resource.status,
      completedAt: resource.completedAt,
      inspectorUserId: resource.agronomistId,
    });
}
