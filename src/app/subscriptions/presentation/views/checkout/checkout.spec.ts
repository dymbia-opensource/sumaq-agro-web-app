import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IamStore } from '../../../../iam/application/iam.store';
import { SubscriptionsStore } from '../../../application/subscriptions.store';
import { PaymentCheckout } from '../../../domain/model/entities/payment-checkout';
import { PaymentStatus } from '../../../domain/model/entities/payment-status';
import { Checkout } from './checkout';

describe('Checkout', () => {
  const payment = {
    reference: 'checkout-reference',
    checkoutUrl: 'https://payments.example.test/checkout',
  } as PaymentCheckout;

  const payments = signal<{ reference: string; status: PaymentStatus }[]>([]);
  const store = {
    selectedPlan: signal({}),
    checkoutAmount: signal({}),
    billingCycle: signal(null),
    paymentResult: signal<PaymentStatus | null>(null),
    processing: signal(false),
    loading: signal(false),
    error: signal(null),
    payments,
    startPaymentCheckout: jasmine.createSpy('startPaymentCheckout'),
    reconcileCheckout: jasmine.createSpy('reconcileCheckout'),
    hasActivePlan: signal(false),
  };

  let checkout: Checkout;

  beforeEach(() => {
    payments.set([]);
    store.startPaymentCheckout.calls.reset();
    store.reconcileCheckout.calls.reset();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: IamStore, useValue: { activeUser: () => ({ id: 7 }) } },
        { provide: SubscriptionsStore, useValue: store },
      ],
    });
    checkout = TestBed.runInInjectionContext(() => new Checkout());
  });

  it('opens the tab before requesting a session and updates only for the matching payment', () => {
    const replace = jasmine.createSpy('replace');
    const tab = { opener: window, closed: false, location: { replace } } as unknown as Window;
    const open = spyOn(window, 'open').and.returnValue(tab);
    store.startPaymentCheckout.and.callFake((ready: (value: PaymentCheckout) => void) => {
      expect(open).toHaveBeenCalled();
      ready(payment);
    });

    checkout.onPayWithMercadoPago();

    expect(tab.opener).toBeNull();
    expect(replace).toHaveBeenCalledOnceWith(payment.checkoutUrl);
    expect(checkout.waiting()).toBeTrue();
    checkout.onRefreshPayment();
    expect(store.reconcileCheckout).toHaveBeenCalledOnceWith(payment.reference);
    payments.set([{ reference: 'older-payment', status: PaymentStatus.COMPLETED }]);
    expect(checkout.waiting()).toBeTrue();
    payments.set([{ reference: payment.reference, status: PaymentStatus.COMPLETED }]);
    expect(checkout.paymentResult()).toBe(PaymentStatus.COMPLETED);
    expect(checkout.waiting()).toBeFalse();
  });

  it('provides the same checkout URL if the browser blocks the new tab', () => {
    spyOn(window, 'open').and.returnValue(null);
    store.startPaymentCheckout.and.callFake((ready: (value: PaymentCheckout) => void) =>
      ready(payment),
    );

    checkout.onPayWithMercadoPago();

    expect(checkout.fallbackCheckoutUrl()).toBe(payment.checkoutUrl);
    checkout.onPayWithMercadoPago();
    expect(store.startPaymentCheckout).toHaveBeenCalledTimes(1);
  });
});
