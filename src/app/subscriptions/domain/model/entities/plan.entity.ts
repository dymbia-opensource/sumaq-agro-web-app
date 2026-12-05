import { Money } from '../../../../shared/domain/model/money';
import { BillingCycle } from './billing-cycle';
import { PlanCode } from './plan-code';

/** Plan of the catalog with its prices and plot quota. */
export class Plan {
  #code: PlanCode;
  #monthlyPrice: Money;
  #annualPrice: Money;
  #plotQuota: number;
  #features: string[];

  constructor(props: {
    code: PlanCode;
    monthlyPrice: Money;
    annualPrice: Money;
    plotQuota: number;
    features?: string[];
  }) {
    this.#code = props.code;
    this.#monthlyPrice = props.monthlyPrice;
    this.#annualPrice = props.annualPrice;
    this.#plotQuota = props.plotQuota;
    this.#features = props.features ?? [];
  }

  get code(): PlanCode {
    return this.#code;
  }

  get monthlyPrice(): Money {
    return this.#monthlyPrice;
  }

  get annualPrice(): Money {
    return this.#annualPrice;
  }

  /** Plots the producer can register with this plan. */
  get plotQuota(): number {
    return this.#plotQuota;
  }

  get features(): string[] {
    return [...this.#features];
  }

  /** Price charged for one billing cycle. */
  priceFor(cycle: BillingCycle): Money {
    return cycle === BillingCycle.ANNUAL ? this.#annualPrice : this.#monthlyPrice;
  }

  /** Money saved by paying the year at once instead of twelve months. */
  annualSavings(): Money {
    const savings = this.#monthlyPrice.amount * 12 - this.#annualPrice.amount;
    return new Money(Math.max(0, savings), this.#monthlyPrice.currency);
  }
}
