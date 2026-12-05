import { BaseEntity } from '../../../../shared/domain/model/base-entity';
import { Money } from '../../../../shared/domain/model/money';

export enum ExpenseCategory {
  INPUTS = 'INPUTS', // seeds, fertilizers...
  LABOR = 'LABOR', // daily wages
  FREIGHT = 'FREIGHT',
}

/** One expense of the ledger. */
export class ExpenseEntry extends BaseEntity {
  #ledgerId: number;
  #category: ExpenseCategory;
  #description: string;
  #quantity: number;
  #unitPrice: Money;
  #expenseDate: Date;
  #notes: string;
  #clientSyncId: string;

  constructor(props: {
    id: number;
    ledgerId: number;
    category: ExpenseCategory;
    description: string;
    quantity: number;
    unitPrice: Money;
    expenseDate: Date;
    notes?: string;
    clientSyncId?: string;
  }) {
    super({ id: props.id });
    this.#ledgerId = props.ledgerId;
    this.#category = props.category;
    this.#description = props.description;
    this.#quantity = props.quantity;
    this.#unitPrice = props.unitPrice;
    this.#expenseDate = props.expenseDate;
    this.#notes = props.notes ?? '';
    this.#clientSyncId = props.clientSyncId ?? '';
  }

  get ledgerId(): number {
    return this.#ledgerId;
  }

  set ledgerId(value: number) {
    this.#ledgerId = value;
  }

  get category(): ExpenseCategory {
    return this.#category;
  }

  set category(value: ExpenseCategory) {
    this.#category = value;
  }

  get description(): string {
    return this.#description;
  }

  set description(value: string) {
    this.#description = value;
  }

  get quantity(): number {
    return this.#quantity;
  }

  set quantity(value: number) {
    this.#quantity = value;
  }

  get unitPrice(): Money {
    return this.#unitPrice;
  }

  set unitPrice(value: Money) {
    this.#unitPrice = value;
  }

  get expenseDate(): Date {
    return this.#expenseDate;
  }

  set expenseDate(value: Date) {
    this.#expenseDate = value;
  }

  get notes(): string {
    return this.#notes;
  }

  set notes(value: string) {
    this.#notes = value;
  }

  /** Id created on the device when the expense is saved offline. */
  get clientSyncId(): string {
    return this.#clientSyncId;
  }

  set clientSyncId(value: string) {
    this.#clientSyncId = value;
  }

  /** quantity * unit price */
  total(): Money {
    return this.#unitPrice.multiply(this.#quantity);
  }
}
