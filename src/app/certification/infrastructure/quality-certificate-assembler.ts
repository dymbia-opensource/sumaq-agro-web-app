import { IssueQualityCertificateCommand } from '../domain/model/issue-quality-certificate.command';
import { CertificateStatus } from '../domain/model/certificate-status';
import { QualityCategory } from '../domain/model/quality-category';
import { QualityCertificate } from '../domain/model/quality-certificate.entity';
import { IssueQualityCertificateRequest } from './issue-quality-certificate.request';
import { QualityCertificateResource } from './quality-certificate-response';

/** Maps quality certificates to and from the API. */
export class QualityCertificateAssembler {
  /**
   * Converts a certificate resource into the domain entity.
   * @param resource - Certificate returned by the API.
   */
  toEntityFromResource = (resource: QualityCertificateResource): QualityCertificate =>
    new QualityCertificate({
      id: resource.id,
      certificateNumber: resource.certificateNumber,
      harvestBatchId: resource.harvestBatchId,
      qualityCategory: resource.qualityCategory as QualityCategory,
      certificateHash: resource.certificateHash,
      issuedByUserId: resource.issuedByUserId,
      issuedAt: new Date(resource.issuedAt),
      status: resource.status as CertificateStatus,
    });

  /**
   * Converts the issue command into its request.
   * @param command - Certificate to issue.
   */
  toIssueRequestFromCommand = (
    command: IssueQualityCertificateCommand,
  ): IssueQualityCertificateRequest => ({
    certificateNumber: command.certificateNumber,
    harvestBatchId: command.harvestBatchId,
    issuedByUserId: command.issuedByUserId,
  });
}
