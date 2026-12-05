import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../../shared/infrastructure/error-handling-enabled-base-type';
import { PlotAdvisorAssignment } from '../../domain/model/entities/plot-advisor-assignment';
import { PlotAdvisorAssignmentAssembler } from '../assemblers/plot-advisor-assignment.assembler';
import { PlotAdvisorAssignmentResource } from '../responses/plot-advisor-assignment.response';

/**
 * HTTP endpoint for the supervision of plots (`/agronomist-assignments`).
 *
 * @remarks
 * The API filters by query parameters here, which is the shape its controller
 * accepts: the cooperative, the producer, the agronomist or one plot.
 */
export class PlotAdvisorAssignmentsApiEndpoint extends ErrorHandlingEnabledBaseType {
  private readonly url = `${environment.platformProviderApiBaseUrl}${environment.platformProviderAgronomistAssignmentsEndpointPath}`;

  /**
   * Creates an instance of PlotAdvisorAssignmentsApiEndpoint.
   * @param http - The HttpClient for making HTTP requests.
   */
  constructor(private readonly http: HttpClient) {
    super();
  }

  /** Loads the plots a producer has under supervision. */
  getByProducer(userId: number): Observable<PlotAdvisorAssignment[]> {
    return this.query(new HttpParams().set('producerUserId', userId));
  }

  /** Loads the plots one agronomist is responsible for. */
  getByAdvisor(userId: number): Observable<PlotAdvisorAssignment[]> {
    return this.query(new HttpParams().set('agronomistUserId', userId));
  }

  /** Loads the single record of one plot, or nothing when it has none. */
  getByPlot(plotId: number): Observable<PlotAdvisorAssignment | null> {
    return this.query(new HttpParams().set('plotId', plotId)).pipe(
      map((items) => {
        if (items.length > 1) throw new Error('profiles.advisory.errors.conflict');

        return items[0] ?? null;
      }),
    );
  }

  /** Loads the assignments of a cooperative. */
  getByCooperative(cooperativeId: number): Observable<PlotAdvisorAssignment[]> {
    return this.query(new HttpParams().set('cooperativeId', cooperativeId));
  }

  /** Assigns an agronomist to a plot of a cooperative. */
  assign(
    cooperativeId: number,
    plotId: number,
    agronomistUserId: number,
  ): Observable<PlotAdvisorAssignment> {
    return this.http
      .post<PlotAdvisorAssignmentResource>(this.url, {
        cooperativeId,
        plotId,
        agronomistUserId,
      })
      .pipe(
        map(PlotAdvisorAssignmentAssembler.toEntity),
        catchError(this.handleError('Failed to assign the agronomist')),
      );
  }

  /** Gives the plot of an assignment to another agronomist. */
  reassign(assignmentId: number, agronomistUserId: number): Observable<PlotAdvisorAssignment> {
    return this.http
      .post<PlotAdvisorAssignmentResource>(this.url + '/' + assignmentId + '/reassignments', {
        agronomistUserId,
      })
      .pipe(
        map(PlotAdvisorAssignmentAssembler.toEntity),
        catchError(this.handleError('Failed to reassign the agronomist')),
      );
  }

  private query(params: HttpParams): Observable<PlotAdvisorAssignment[]> {
    return this.http.get<PlotAdvisorAssignmentResource[]>(this.url, { params }).pipe(
      map((items) => items.map(PlotAdvisorAssignmentAssembler.toEntity)),
      catchError(this.handleError('Failed to fetch agronomist assignments')),
    );
  }
}
