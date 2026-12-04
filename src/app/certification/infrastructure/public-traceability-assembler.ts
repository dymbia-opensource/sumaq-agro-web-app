import { CertificateStatus } from '../domain/model/certificate-status';
import { HarvestCropType } from '../domain/model/crop-type';
import { PublicTraceabilityRecord } from '../domain/model/public-traceability-record.entity';
import { QualityCategory } from '../domain/model/quality-category';
import { PublicTraceabilityResource } from './public-traceability-response';

/** Maps the public verification of a certificate. */
export class PublicTraceabilityAssembler {
  /**
   * Converts the verification returned by the API into the domain record.
   * @param resource - Public verification.
   */
  toEntityFromResource = (resource: PublicTraceabilityResource): PublicTraceabilityRecord =>
    new PublicTraceabilityRecord({
      certificateNumber: resource.certificateNumber,
      status: resource.status as CertificateStatus,
      authentic: resource.authentic,
      batchCode: resource.batchCode,
      cropType: resource.cropType as HarvestCropType | null,
      qualityCategory: resource.qualityCategory as QualityCategory | null,
      qualityScore: resource.qualityScore,
      plotName: resource.plotName,
      region: resource.region,
      seedVariety: resource.seedVariety,
    });
}
