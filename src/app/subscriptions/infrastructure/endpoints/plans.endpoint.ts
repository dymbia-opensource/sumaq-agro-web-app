import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../../shared/infrastructure/error-handling-enabled-base-type';
import { Plan } from '../../domain/model/entities/plan.entity';
import { PlanAssembler } from '../assemblers/plan.assembler';
import { PlanResource } from '../responses/plan.response';

const plansApiEndpointUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderPlansEndpointPath}`;

/**
 * Encapsulates the HTTP operations of the subscription plans (`/plans`).
 */
export class PlansApiEndpoint extends ErrorHandlingEnabledBaseType {
  private readonly assembler = new PlanAssembler();

  /**
   * Creates an instance of PlansApiEndpoint.
   * @param http - The HttpClient for making HTTP requests.
   */
  constructor(private readonly http: HttpClient) {
    super();
  }

  /**
   * Retrieves the catalog of plans.
   * @returns Stream with the plans.
   */
  getAll(): Observable<Plan[]> {
    return this.http.get<PlanResource[]>(plansApiEndpointUrl).pipe(
      map((resources) => resources.map(this.assembler.toEntityFromResource)),
      catchError(this.handleError('Failed to fetch plans')),
    );
  }
}
