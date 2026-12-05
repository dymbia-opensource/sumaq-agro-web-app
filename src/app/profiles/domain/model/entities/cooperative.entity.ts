import { BaseEntity } from '../../../../shared/domain/model/base-entity';

/**
 * Institutional profile of a cooperative managed by a cooperative director.
 *
 * The cooperative is the aggregate root of the institutional information
 * managed by Profiles. Agricultural plots and campaigns remain in Field
 * Management and are only referenced by their identifiers in later features.
 */
export class Cooperative extends BaseEntity {
  readonly #directorUserId: number;
  #legalName: string;
  #region: string;
  #institutionalEmail: string;
  #legalRepresentative: string;
  #ruc: string;
  #headquartersAddress: string;
  #switchboardPhone: string;

  constructor(props: {
    id: number;
    directorUserId: number;
    legalName: string;
    region: string;
    institutionalEmail: string;
    legalRepresentative: string;
    ruc: string;
    headquartersAddress: string;
    switchboardPhone: string;
  }) {
    super({ id: props.id });
    this.#directorUserId = props.directorUserId;
    this.#legalName = props.legalName;
    this.#region = props.region;
    this.#institutionalEmail = props.institutionalEmail;
    this.#legalRepresentative = props.legalRepresentative;
    this.#ruc = props.ruc;
    this.#headquartersAddress = props.headquartersAddress;
    this.#switchboardPhone = props.switchboardPhone;
  }

  get directorUserId(): number {
    return this.#directorUserId;
  }
  get legalName(): string {
    return this.#legalName;
  }
  get region(): string {
    return this.#region;
  }
  get institutionalEmail(): string {
    return this.#institutionalEmail;
  }
  get legalRepresentative(): string {
    return this.#legalRepresentative;
  }
  get ruc(): string {
    return this.#ruc;
  }
  get headquartersAddress(): string {
    return this.#headquartersAddress;
  }
  get switchboardPhone(): string {
    return this.#switchboardPhone;
  }

  /** Updates the legal and contact information managed by the director. */
  updateInstitutionalData(data: {
    legalName: string;
    region: string;
    institutionalEmail: string;
    legalRepresentative: string;
    ruc: string;
    headquartersAddress: string;
    switchboardPhone: string;
  }): void {
    const values = Object.fromEntries(
      Object.entries(data).map(([key, value]) => [key, value.trim()]),
    ) as typeof data;

    if (Object.values(values).some((value) => !value)) {
      throw new Error('profiles.errors.institutional-required');
    }
    if (!/^\d{11}$/.test(values.ruc)) {
      throw new Error('profiles.errors.ruc');
    }
    if (!/^\S+@\S+\.\S+$/.test(values.institutionalEmail)) {
      throw new Error('profiles.errors.email');
    }

    this.#legalName = values.legalName;
    this.#region = values.region;
    this.#institutionalEmail = values.institutionalEmail.toLowerCase();
    this.#legalRepresentative = values.legalRepresentative;
    this.#ruc = values.ruc;
    this.#headquartersAddress = values.headquartersAddress;
    this.#switchboardPhone = values.switchboardPhone;
  }
}
