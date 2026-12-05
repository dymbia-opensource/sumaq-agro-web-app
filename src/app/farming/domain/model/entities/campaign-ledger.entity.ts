import { BaseEntity } from '../../../../shared/domain/model/base-entity';
import { Money } from '../../../../shared/domain/model/money';
import { ExpenseCategory, ExpenseEntry } from './expense-entry.entity';

export enum YieldUnit {
  SACK = 'SACK', // potato
  QUINTAL = 'QUINTAL', // coffee (46 kg)
}

/** Cost ledger of a campaign: expenses and expected/actual yield. */
export class CampaignLedger extends BaseEntity {
  #campaignId: number;
  #entries: ExpenseEntry[];
  #expectedYield: number;
  #actualYield: number | null;
  #yieldUnit: YieldUnit;
  #frozen: boolean;
  #currency: string;

  constructor(props: {
    id: number;
    campaignId: number;
    entries?: ExpenseEntry[];
    expectedYield?: number;
    actualYield?: number | null;
    yieldUnit?: YieldUnit;
    frozen?: boolean;
    currency?: string;
  }) {
    super({ id: props.id });
    this.#campaignId = props.campaignId;
    this.#entries = props.entries ?? [];
    this.#expectedYield = props.expectedYield ?? 0;
    this.#actualYield = props.actualYield ?? null;
    this.#yieldUnit = props.yieldUnit ?? YieldUnit.SACK;
    this.#frozen = props.frozen ?? false;
    this.#currency = props.currency ?? 'PEN';
  }

  get campaignId(): number {
    return this.#campaignId;
  }

  set campaignId(value: number) {
    this.#campaignId = value;
  }

  get entries(): ExpenseEntry[] {
    return this.#entries;
  }

  set entries(value: ExpenseEntry[]) {
    this.#entries = value;
  }

  get expectedYield(): number {
    return this.#expectedYield;
  }

  set expectedYield(value: number) {
    this.#expectedYield = value;
  }

  get actualYield(): number | null {
    return this.#actualYield;
  }

  set actualYield(value: number | null) {
    this.#actualYield = value;
  }

  get yieldUnit(): YieldUnit {
    return this.#yieldUnit;
  }

  set yieldUnit(value: YieldUnit) {
    this.#yieldUnit = value;
  }

  /** A frozen ledger does not accept more expenses. */
  get frozen(): boolean {
    return this.#frozen;
  }

  set frozen(value: boolean) {
    this.#frozen = value;
  }

  get currency(): string {
    return this.#currency;
  }

  set currency(value: string) {
    this.#currency = value;
  }

  /** Most recent first. If a category is given, only that one. */
  expenseHistory(category?: ExpenseCategory | null): ExpenseEntry[] {
    return [...this.#entries]
      .sort((a, b) => b.expenseDate.getTime() - a.expenseDate.getTime())
      .filter((entry) => !category || entry.category === category);
  }

  totalInvestment(): Money {
    return this.sumOf(this.#entries);
  }

  totalByCategory(category: ExpenseCategory): Money {
    return this.sumOf(this.#entries.filter((entry) => entry.category === category));
  }

  /** Percentage (0-100) of the total investment. */
  percentageByCategory(category: ExpenseCategory): number {
    const total = this.totalInvestment().amount;
    return total === 0 ? 0 : (this.totalByCategory(category).amount / total) * 100;
  }

  /** Actual yield if there is one, otherwise the expected one. */
  referenceYield(): number {
    return this.#actualYield ?? this.#expectedYield;
  }

  /** Total investment / yield. */
  breakevenPrice(): Money {
    return this.breakevenPriceFor(this.referenceYield());
  }

  /** Same as breakevenPrice, but with the yield we pass. */
  breakevenPriceFor(yieldQuantity: number): Money {
    return yieldQuantity > 0
      ? this.totalInvestment().multiply(1 / yieldQuantity)
      : new Money(0, this.#currency);
  }

  /** Breakeven price + margin (%), rounded up. */
  suggestedPrice(marginPercentage = 0): Money {
    return new Money(
      Math.ceil(this.breakevenPrice().amount * (1 + marginPercentage / 100)),
      this.#currency,
    );
  }

  /** Without a category it uses the total investment. */
  costPerHectare(areaHectares: number, category?: ExpenseCategory): Money {
    if (areaHectares <= 0) return new Money(0, this.#currency);
    const total = category ? this.totalByCategory(category) : this.totalInvestment();
    return total.multiply(1 / areaHectares);
  }

  yieldPerHectare(areaHectares: number): number {
    return areaHectares <= 0 ? 0 : this.referenceYield() / areaHectares;
  }

  private sumOf(entries: ExpenseEntry[]): Money {
    return entries.reduce((sum, entry) => sum.add(entry.total()), new Money(0, this.#currency));
  }
}
