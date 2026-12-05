import { TechnicalPrescription } from '../../domain/model/entities/technical-prescription.entity';
import { TechnicalPrescriptionResource } from '../responses/technical-prescription.response';

/**
 * Maps technical prescription resources from the API to domain entities.
 */
export class TechnicalPrescriptionAssembler {
  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource = (resource: TechnicalPrescriptionResource): TechnicalPrescription =>
    new TechnicalPrescription({ ...resource, reportId: resource.pestReportId });
}
