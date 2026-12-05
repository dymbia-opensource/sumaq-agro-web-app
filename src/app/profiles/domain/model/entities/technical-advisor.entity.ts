import { BaseEntity } from '../../../../shared/domain/model/base-entity';

/** Domain entity representing a technical advisor (agronomist) assigned to a cooperative. */
export class TechnicalAdvisor extends BaseEntity {
  readonly #cooperativeId: number;
  readonly userId?: number;
  #name: string;
  #cipCode: string;
  #phone: string;
  #assignedPlotsCount: number;

  constructor(props: {
    id?: number | string;
    cooperativeId: number;
    userId?: number;
    name: string;
    cipCode: string;
    phone: string;
    assignedPlotsCount: number;
  }) {
    super({ id: props.id ?? 0 });
    this.#cooperativeId = props.cooperativeId;
    this.userId = props.userId;
    this.#name = props.name;
    this.#cipCode = props.cipCode;
    this.#phone = props.phone;
    this.#assignedPlotsCount = props.assignedPlotsCount;
  }

  get cooperativeId(): number {
    return this.#cooperativeId;
  }

  get name(): string {
    return this.#name;
  }

  get cipCode(): string {
    return this.#cipCode;
  }

  get phone(): string {
    return this.#phone;
  }

  get assignedPlotsCount(): number {
    return this.#assignedPlotsCount;
  }
}
