import { TechnicalPrescription } from '../domain/model/technical-prescription.entity';
import { TechnicalPrescriptionResource } from './technical-prescription-response';

export class TechnicalPrescriptionAssembler {
  toEntityFromResource = (resource: TechnicalPrescriptionResource): TechnicalPrescription =>
    new TechnicalPrescription({ ...resource, reportId: resource.pestReportId });
}
