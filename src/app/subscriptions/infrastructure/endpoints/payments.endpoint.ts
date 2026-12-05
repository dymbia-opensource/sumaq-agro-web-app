import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../../shared/infrastructure/error-handling-enabled-base-type';
import { Payment } from '../../domain/model/entities/payment.entity';
import { PaymentAssembler } from '../assemblers/payment.assembler';
import { PaymentResource } from '../responses/payment.response';

const paymentsApiEndpointUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderSubscriptionsEndpointPath}/me/payments`;

/**
 * Encapsulates the HTTP operations of the payments of the signed-in account (`/subscriptions/me/payments`).
 */
export class PaymentsApiEndpoint extends ErrorHandlingEnabledBaseType {
  private readonly assembler = new PaymentAssembler();

  /**
   * Creates an instance of PaymentsApiEndpoint.
   * @param http - The HttpClient for making HTTP requests.
   */
  constructor(private readonly http: HttpClient) {
    super();
  }

  /**
   * Retrieves the payment history, newest first.
   * @returns Stream with the payments.
   */
  getAll(): Observable<Payment[]> {
    return this.http.get<PaymentResource[]>(paymentsApiEndpointUrl).pipe(
      map((resources) => resources.map(this.assembler.toEntityFromResource)),
      catchError(this.handleError('Failed to fetch payments')),
    );
  }
}
