import { DOCUMENT } from '@angular/common';
import { Component, computed, DestroyRef, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { take, takeWhile, timer } from 'rxjs';
import { environment } from '../../../../../environments/environment';
import { IamStore } from '../../../../iam/application/iam.store';
import { MessageCard } from '../../../../shared/presentation/components/message-card/message-card';
import { SubscriptionsStore } from '../../../application/subscriptions.store';
import { PaymentStatus } from '../../../domain/model/entities/payment-status';

/**
 * Checkout summary of the selected plan. The producer pays on Mercado Pago
 * Checkout Pro; the simulated payment of the `dev` profile stays as a
 * secondary option while developing.
 */
@Component({
  selector: 'app-checkout',
  imports: [
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MessageCard,
    RouterLink,
    TranslatePipe,
  ],
  host: { '(window:focus)': 'onRefreshPayment()' },
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly store = inject(SubscriptionsStore);
  private readonly destroyRef = inject(DestroyRef);
  private readonly checkoutReference = signal<string | null>(null);
  private readonly iamStore = inject(IamStore);

  protected readonly dashboardRoute = computed(
    () => this.iamStore.activeUser()?.initialRoute ?? null,
  );

  readonly selectedPlan = this.store.selectedPlan;
  readonly cycle = this.store.billingCycle;
  readonly amount = this.store.checkoutAmount;
  private readonly checkoutStatus = computed(() => {
    const reference = this.checkoutReference();
    return this.store.payments().find((payment) => payment.reference === reference)?.status;
  });

  readonly paymentResult = computed(() =>
    this.checkoutStatus() === PaymentStatus.COMPLETED
      ? PaymentStatus.COMPLETED
      : (this.store.paymentResult() ?? this.checkoutStatus() ?? null),
  );
  readonly waiting = computed(
    () =>
      this.checkoutReference() !== null &&
      this.paymentResult() !== PaymentStatus.COMPLETED &&
      this.checkoutStatus() !== PaymentStatus.REJECTED,
  );
  readonly fallbackCheckoutUrl = signal<string | null>(null);
  readonly processing = this.store.processing;
  readonly error = this.store.error;

  protected readonly paymentStatuses = PaymentStatus;
  protected readonly demoPaymentsEnabled = environment.demoCheckoutEnabled;

  constructor() {
    effect(() => {
      const route = this.dashboardRoute();
      if (route && this.paymentResult() === PaymentStatus.COMPLETED && this.store.hasActivePlan()) {
        void this.router.navigateByUrl(route, {
          replaceUrl: true,
        });
      }
    });
  }

  /** Opens the Mercado Pago page where the producer pays the selected plan. */
  onPayWithMercadoPago(): void {
    if (!this.selectedPlan() || !this.amount() || this.processing() || this.waiting()) return;

    const tab = this.document.defaultView?.open('', '_blank');
    if (tab) tab.opener = null;
    this.fallbackCheckoutUrl.set(null);
    this.store.startPaymentCheckout(
      (checkout) => {
        if (this.destroyRef.destroyed) {
          tab?.close();
          return;
        }

        this.checkoutReference.set(checkout.reference);
        if (tab && !tab.closed) tab.location.replace(checkout.checkoutUrl);
        else this.fallbackCheckoutUrl.set(checkout.checkoutUrl);

        timer(0, 5000)
          .pipe(
            take(25),
            takeWhile(() => this.checkoutReference() === checkout.reference && this.waiting()),
            takeUntilDestroyed(this.destroyRef),
          )
          .subscribe(() => this.onRefreshPayment());
      },
      () => tab?.close(),
    );
  }

  onRefreshPayment(): void {
    const reference = this.checkoutReference();
    if (reference && this.waiting()) this.store.reconcileCheckout(reference);
  }

  /** Submits a demo payment using the current session identity. */
  onPay(status: PaymentStatus.COMPLETED | PaymentStatus.REJECTED): void {
    if (!this.demoPaymentsEnabled || this.waiting()) return;

    const amount = this.amount();
    const userId = this.iamStore.activeUser()?.id ?? null;

    if (userId === null || !amount || !this.selectedPlan() || this.processing()) {
      return;
    }

    this.store.submitPayment(status, userId);
  }

  /** Leaves checkout and clears its transient state. */
  onReturnToCatalog(): void {
    this.store.resetCheckout();
    void this.router.navigate(['/subscriptions/plans']);
  }
}
