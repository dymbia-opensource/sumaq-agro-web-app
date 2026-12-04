import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../shared/infrastructure/error-handling-enabled-base-type';
import { VerifyCertificateCommand } from '../domain/model/verify-certificate.command';
import { PublicTraceabilityRecord } from '../domain/model/public-traceability-record.entity';
import { PublicTraceabilityAssembler } from './public-traceability-assembler';
import { PublicTraceabilityResource } from './public-traceability-response';

/**
 * HTTP endpoint for the public verification of certificates (`/public/traceability`).
 *
 * @remarks
 * It extends {@link ErrorHandlingEnabledBaseType} like the other endpoints, but HTTP errors reach the
 * store untouched: the store needs the HTTP status (401, 403, 404, 409) to show the right message.
 */
export class PublicTraceabilityApiEndpoint extends ErrorHandlingEnabledBaseType {
  private readonly url = `${environment.platformProviderApiBaseUrl}${environment.platformProviderPublicTraceabilityEndpointPath}`;
  private readonly assembler = new PublicTraceabilityAssembler();

  /**
   * Creates an instance of PublicTraceabilityApiEndpoint.
   * @param http - The HttpClient for making HTTP requests.
   */
  constructor(private readonly http: HttpClient) {
    super();
  }

  verify(command: VerifyCertificateCommand): Observable<PublicTraceabilityRecord> {
    return this.http
      .get<PublicTraceabilityResource>(this.url, {
        params: { number: command.number, hash: command.hash },
      })
      .pipe(map(this.assembler.toEntityFromResource));
  }
}
