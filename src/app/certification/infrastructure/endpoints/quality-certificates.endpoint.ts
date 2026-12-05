import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../../shared/infrastructure/error-handling-enabled-base-type';
import { IssueQualityCertificateCommand } from '../../domain/model/commands/issue-quality-certificate.command';
import { RevokeQualityCertificateCommand } from '../../domain/model/commands/revoke-quality-certificate.command';
import { QualityCertificate } from '../../domain/model/entities/quality-certificate.entity';
import { QualityCertificateAssembler } from '../assemblers/quality-certificate.assembler';
import { QualityCertificateResource } from '../responses/quality-certificate.response';

/**
 * HTTP endpoint for the quality certificates (`/quality-certificates`).
 *
 * @remarks
 * It extends {@link ErrorHandlingEnabledBaseType} like the other endpoints, but HTTP errors reach the
 * store untouched: the store needs the HTTP status (401, 403, 404, 409) to show the right message.
 */
export class QualityCertificatesApiEndpoint extends ErrorHandlingEnabledBaseType {
  private readonly url = `${environment.platformProviderApiBaseUrl}${environment.platformProviderQualityCertificatesEndpointPath}`;
  private readonly assembler = new QualityCertificateAssembler();

  /**
   * Creates an instance of QualityCertificatesApiEndpoint.
   * @param http - The HttpClient for making HTTP requests.
   */
  constructor(private readonly http: HttpClient) {
    super();
  }

  issue(command: IssueQualityCertificateCommand): Observable<QualityCertificate> {
    return this.http
      .post<QualityCertificateResource>(this.url, this.assembler.toIssueRequestFromCommand(command))
      .pipe(map(this.assembler.toEntityFromResource));
  }

  getByNumber(certificateNumber: string): Observable<QualityCertificate> {
    return this.http
      .get<QualityCertificateResource>(this.url, { params: { certificateNumber } })
      .pipe(map(this.assembler.toEntityFromResource));
  }

  revoke(command: RevokeQualityCertificateCommand): Observable<QualityCertificate> {
    return this.http
      .post<QualityCertificateResource>(`${this.url}/${command.certificateId}/revocation`, null)
      .pipe(map(this.assembler.toEntityFromResource));
  }

  /**
   * Downloads the PDF of a certificate, with its QR code.
   * @param certificateId - Certificate to download.
   */
  document(certificateId: number): Observable<Blob> {
    return this.http.get(`${this.url}/${certificateId}/document`, { responseType: 'blob' });
  }
}
