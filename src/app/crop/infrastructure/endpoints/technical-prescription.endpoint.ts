import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../../shared/infrastructure/error-handling-enabled-base-type';
import { IssueTechnicalPrescriptionCommand } from '../../domain/model/commands/issue-technical-prescription.command';
import { TechnicalPrescription } from '../../domain/model/entities/technical-prescription.entity';
import { TechnicalPrescriptionAssembler } from '../assemblers/technical-prescription.assembler';
import { TechnicalPrescriptionResource } from '../responses/technical-prescription.response';

const technicalPrescriptionsApiEndpointUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderTechnicalPrescriptionsEndpointPath}`;

/**
 * Encapsulates the HTTP operations of the technical prescriptions (`/technical-prescriptions`).
 */
export class TechnicalPrescriptionsApiEndpoint extends ErrorHandlingEnabledBaseType {
  private readonly assembler = new TechnicalPrescriptionAssembler();

  /**
   * Creates an instance of TechnicalPrescriptionsApiEndpoint.
   * @param http - The HttpClient for making HTTP requests.
   */
  constructor(private readonly http: HttpClient) {
    super();
  }

  /**
   * Retrieves the prescriptions of a plot.
   * @param plotId - Plot identifier.
   * @returns Stream with the prescriptions.
   */
  getByPlot(plotId: number): Observable<TechnicalPrescription[]> {
    return this.http
      .get<TechnicalPrescriptionResource[]>(technicalPrescriptionsApiEndpointUrl, {
        params: { plotId },
      })
      .pipe(
        map((items) => items.map(this.assembler.toEntityFromResource)),
        catchError(this.handleError('Failed to fetch technical prescriptions')),
      );
  }

  /**
   * Issues a prescription for an inspected pest report.
   * @param command - Command with the prescription data.
   * @returns Stream with the issued prescription.
   */
  issue(command: IssueTechnicalPrescriptionCommand): Observable<TechnicalPrescription> {
    const { reportId, agronomistId, product, dosage, instructions, applicationDate } = command;
    return this.http
      .post<TechnicalPrescriptionResource>(technicalPrescriptionsApiEndpointUrl, {
        pestReportId: reportId,
        agronomistId,
        product,
        dosage,
        instructions,
        applicationDate,
      })
      .pipe(
        map(this.assembler.toEntityFromResource),
        catchError(this.handleError('Failed to issue the technical prescription')),
      );
  }

  /**
   * Registers that the producer applied a prescription.
   * @param id - Prescription identifier.
   * @returns Stream with the applied prescription.
   */
  apply(id: number): Observable<TechnicalPrescription> {
    return this.http
      .post<TechnicalPrescriptionResource>(
        `${technicalPrescriptionsApiEndpointUrl}/${id}/application`,
        null,
      )
      .pipe(
        map(this.assembler.toEntityFromResource),
        catchError(this.handleError('Failed to apply the technical prescription')),
      );
  }
}
