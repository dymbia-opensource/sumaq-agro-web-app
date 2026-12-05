import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../../shared/infrastructure/error-handling-enabled-base-type';
import { FieldInspection } from '../../domain/model/entities/field-inspection.entity';
import { ScheduleFieldInspectionCommand } from '../../domain/model/commands/schedule-field-inspection.command';
import { FieldInspectionAssembler } from '../assemblers/field-inspection.assembler';
import { FieldInspectionResource } from '../responses/field-inspection.response';

const fieldInspectionsApiEndpointUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderFieldInspectionsEndpointPath}`;

/**
 * Encapsulates the HTTP operations of the field inspections (`/field-inspections`).
 */
export class FieldInspectionsApiEndpoint extends ErrorHandlingEnabledBaseType {
  private readonly assembler = new FieldInspectionAssembler();

  /**
   * Creates an instance of FieldInspectionsApiEndpoint.
   * @param http - The HttpClient for making HTTP requests.
   */
  constructor(private readonly http: HttpClient) {
    super();
  }

  /**
   * Retrieves the inspections of a plot.
   * @param plotId - Plot identifier.
   * @returns Stream with the inspections.
   */
  getByPlot(plotId: number): Observable<FieldInspection[]> {
    return this.http
      .get<FieldInspectionResource[]>(fieldInspectionsApiEndpointUrl, { params: { plotId } })
      .pipe(
        map((items) => items.map(this.assembler.toEntityFromResource)),
        catchError(this.handleError('Failed to fetch field inspections')),
      );
  }

  /**
   * Schedules an inspection of a pest report.
   * @param command - Command with the report and the date.
   * @param agronomistId - Agronomist who visits the plot.
   * @returns Stream with the scheduled inspection.
   */
  schedule(
    command: ScheduleFieldInspectionCommand,
    agronomistId: number,
  ): Observable<FieldInspection> {
    return this.http
      .post<FieldInspectionResource>(fieldInspectionsApiEndpointUrl, {
        pestReportId: command.reportId,
        agronomistId,
        scheduledAt: command.scheduledAt,
      })
      .pipe(
        map(this.assembler.toEntityFromResource),
        catchError(this.handleError('Failed to schedule the field inspection')),
      );
  }

  /**
   * Completes an inspection with its findings.
   * @param id - Inspection identifier.
   * @param findings - Findings written by the agronomist.
   * @returns Stream with the completed inspection.
   */
  complete(id: number, findings: string): Observable<FieldInspection> {
    return this.http
      .post<FieldInspectionResource>(`${fieldInspectionsApiEndpointUrl}/${id}/completion`, {
        findings,
      })
      .pipe(
        map(this.assembler.toEntityFromResource),
        catchError(this.handleError('Failed to complete the field inspection')),
      );
  }
}
