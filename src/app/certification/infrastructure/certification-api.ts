import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { BaseApi } from '../../shared/infrastructure/base-api';
import { ExtractRepresentativeSampleCommand } from '../domain/model/extract-representative-sample.command';
import { GradePotatoCalibersCommand } from '../domain/model/grade-potato-calibers.command';
import { IssueQualityCertificateCommand } from '../domain/model/issue-quality-certificate.command';
import { PerformCoffeeCuppingCommand } from '../domain/model/perform-coffee-cupping.command';
import { RegisterHarvestBatchCommand } from '../domain/model/register-harvest-batch.command';
import { RevokeQualityCertificateCommand } from '../domain/model/revoke-quality-certificate.command';
import { VerifyCertificateCommand } from '../domain/model/verify-certificate.command';
import { WeighDeliveredBatchCommand } from '../domain/model/weigh-delivered-batch.command';
import { HarvestBatchesApiEndpoint } from './harvest-batches-api-endpoint';
import { PublicTraceabilityApiEndpoint } from './public-traceability-api-endpoint';
import { QualityCertificatesApiEndpoint } from './quality-certificates-api-endpoint';
import { FileDownloader } from '../../shared/infrastructure/file-downloader';

/**
 * Infrastructure facade of Harvest Certification: batches, certificates and
 * their public verification.
 */
@Injectable({ providedIn: 'root' })
export class CertificationApi extends BaseApi {
  private readonly http = inject(HttpClient);
  private readonly batches = new HarvestBatchesApiEndpoint(this.http);
  private readonly certificates = new QualityCertificatesApiEndpoint(this.http);
  private readonly traceability = new PublicTraceabilityApiEndpoint(this.http);
  private readonly fileDownloader = inject(FileDownloader);

  getBatchesByCooperative = (cooperativeId: number) => this.batches.getByCooperative(cooperativeId);
  getBatch = (batchId: number) => this.batches.getById(batchId);
  registerBatch = (command: RegisterHarvestBatchCommand) => this.batches.register(command);
  weighBatch = (command: WeighDeliveredBatchCommand) => this.batches.weigh(command);
  extractSample = (command: ExtractRepresentativeSampleCommand) =>
    this.batches.extractSample(command);
  gradePotato = (command: GradePotatoCalibersCommand) => this.batches.gradePotato(command);
  cupCoffee = (command: PerformCoffeeCuppingCommand) => this.batches.cupCoffee(command);

  issueCertificate = (command: IssueQualityCertificateCommand) => this.certificates.issue(command);
  getCertificateByNumber = (certificateNumber: string) =>
    this.certificates.getByNumber(certificateNumber);
  revokeCertificate = (command: RevokeQualityCertificateCommand) =>
    this.certificates.revoke(command);
  getCertificateDocument = (certificateId: number) => this.certificates.document(certificateId);

  /**
   * Saves the PDF of a certificate on the device.
   * @param fileName - Name of the downloaded file.
   * @param content - PDF of the certificate.
   */
  saveCertificateDocument = (fileName: string, content: Blob): void =>
    this.fileDownloader.save({ fileName, content });

  verifyCertificate = (command: VerifyCertificateCommand) => this.traceability.verify(command);
}
