import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ErrorHandlingEnabledBaseType } from '../../../shared/infrastructure/error-handling-enabled-base-type';
import { BillingCycle } from '../../domain/model/entities/billing-cycle';
import { ConfirmPaymentCommand } from '../../domain/model/commands/confirm-payment.command';
import { Payment } from '../../domain/model/entities/payment.entity';
import { PaymentCheckout } from '../../domain/model/entities/payment-checkout';
import { PaymentStatus } from '../../domain/model/entities/payment-status';
import { PlanCode } from '../../domain/model/entities/plan-code';
import { StartPaymentCheckoutCommand } from '../../domain/model/commands/start-payment-checkout.command';
import { Subscription } from '../../domain/model/entities/subscription.entity';
import { PaymentAssembler } from '../assemblers/payment.assembler';
import { PaymentCheckoutAssembler } from '../assemblers/payment-checkout.assembler';
import { PaymentCheckoutResource } from '../responses/payment-checkout.response';
import { PaymentResource } from '../responses/payment.response';
import { SubscriptionAssembler } from '../assemblers/subscription.assembler';
import { SubscriptionResource } from '../responses/subscription.response';

const subscriptionsApiEndpointUrl = `${environment.platformProviderApiBaseUrl}${environment.platformProviderSubscriptionsEndpointPath}/me`;

/**
 * Encapsulates the HTTP operations of the subscription of the signed-in account (`/subscriptions/me`).
 */
export class SubscriptionsApiEndpoint extends ErrorHandlingEnabledBaseType {
  private readonly assembler = new SubscriptionAssembler();
  private readonly paymentAssembler = new PaymentAssembler();
  private readonly checkoutAssembler = new PaymentCheckoutAssembler();

  /**
   * Creates an instance of SubscriptionsApiEndpoint.
   * @param http - The HttpClient for making HTTP requests.
   */
  constructor(private readonly http: HttpClient) {
    super();
  }

  /**
   * Retrieves the subscription of the account.
   * @returns Stream with the subscription, or `null` when the account has none yet.
   */
  getMine(): Observable<Subscription | null> {
    return this.http.get<SubscriptionResource | null>(subscriptionsApiEndpointUrl).pipe(
      map((resource) => (resource === null ? null : this.assembler.toEntityFromResource(resource))),
      catchError(this.handleError('Failed to fetch the subscription')),
    );
  }

  /**
   * Cancels the renewal of the subscription.
   * @returns Stream with the cancelled subscription.
   */
  cancel(): Observable<Subscription> {
    return this.http
      .post<SubscriptionResource>(`${subscriptionsApiEndpointUrl}/cancellation`, null)
      .pipe(
        map(this.assembler.toEntityFromResource),
        catchError(this.handleError('Failed to cancel the subscription')),
      );
  }

  /**
   * Starts paying a plan with Mercado Pago Checkout Pro.
   * @param command - Plan and billing cycle.
   * @returns The checkout, with the Mercado Pago page to open.
   */
  startCheckoutSession(command: StartPaymentCheckoutCommand): Observable<PaymentCheckout> {
    return this.http
      .post<PaymentCheckoutResource>(
        `${subscriptionsApiEndpointUrl}/checkout-sessions`,
        this.checkoutAssembler.toStartRequestFromCommand(command),
      )
      .pipe(
        map(this.checkoutAssembler.toEntityFromResource),
        catchError(this.handleError('Failed to start the checkout')),
      );
  }

  /**
   * Reconciles a checkout against Mercado Pago.
   * @param reference - External reference of the checkout.
   * @returns The payment with its outcome.
   */
  reconcileCheckout(reference: string): Observable<Payment> {
    return this.http
      .post<PaymentResource>(`${subscriptionsApiEndpointUrl}/payment-reconciliations`, {
        reference,
      })
      .pipe(
        map(this.paymentAssembler.toEntityFromResource),
        catchError(this.handleError('Failed to reconcile the checkout')),
      );
  }

  /**
   * Confirms the payment that Mercado Pago reports on its return address.
   * @param command - Payment id given by Mercado Pago.
   * @returns The payment with its outcome (COMPLETED, REJECTED or PENDING).
   */
  confirmPayment(command: ConfirmPaymentCommand): Observable<Payment> {
    return this.http
      .post<PaymentResource>(
        `${subscriptionsApiEndpointUrl}/payment-confirmations`,
        this.checkoutAssembler.toConfirmRequestFromCommand(command),
      )
      .pipe(
        map(this.paymentAssembler.toEntityFromResource),
        catchError(this.handleError('Failed to confirm the payment')),
      );
  }

  /**
   * Simulated payment of the `dev` profile of the platform (`POST /subscriptions/me/simulated-payments`).
   * @param planCode - Plan to pay.
   * @param billingCycle - Monthly or yearly billing.
   * @param simulatedOutcome - Outcome the simulator must return.
   * @returns The recorded payment.
   */
  checkout(
    planCode: PlanCode,
    billingCycle: BillingCycle,
    simulatedOutcome: PaymentStatus.COMPLETED | PaymentStatus.REJECTED,
  ): Observable<Payment> {
    return this.http
      .post<PaymentResource>(`${subscriptionsApiEndpointUrl}/simulated-payments`, {
        planCode,
        billingCycle,
        simulatedOutcome,
      })
      .pipe(
        map(this.paymentAssembler.toEntityFromResource),
        catchError(this.handleError('Failed to record the simulated payment')),
      );
  }
}
