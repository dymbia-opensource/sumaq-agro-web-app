import { BaseEntity } from '../../../../shared/domain/model/base-entity';

/**
 * Contact and account preferences of an independent farmer.
 *
 * @remarks
 * Authentication credentials do not belong here. They are intentionally left
 * for IAM, which is outside the scope of the current delivery.
 */
export class FarmerProfile extends BaseEntity {
  readonly #userId: number;
  #phoneNumber: string;
  readonly #email: string;
  #firstName: string;
  #lastName: string;
  #dni: string;
  #sector: string;

  constructor(props: {
    id: number;
    userId: number;
    phoneNumber: string;
    email: string;
    firstName?: string;
    lastName?: string;
    dni?: string;
    sector?: string;
  }) {
    super({ id: props.id });
    this.#userId = props.userId;
    this.#firstName = props.firstName?.trim() ?? '';
    this.#lastName = props.lastName?.trim() ?? '';
    this.#phoneNumber = props.phoneNumber.trim();
    this.#email = props.email;
    this.#dni = props.dni?.trim() ?? '';
    this.#sector = props.sector?.trim() ?? '';
  }

  /** DNI the producer added so the cooperative does not have to type it; empty when he did not. */
  get dni(): string {
    return this.#dni;
  }

  /**
   * Replaces the DNI; an empty value removes it.
   * @param value - Eight digits, or empty.
   */
  updateDni(value: string): void {
    const dni = value.trim();
    if (dni && !/^\d{8}$/.test(dni)) {
      throw new Error('profiles.errors.dni');
    }
    this.#dni = dni;
  }

  get sector(): string {
    return this.#sector;
  }

  updateSector(value: string): void {
    const sector = value.trim();
    if (sector.length > 100) throw new Error('profiles.errors.sector');
    this.#sector = sector;
  }

  /** Checks persisted contact details, rather than unsaved form values. */
  get missingPlotRegistrationFields(): ('dni' | 'phoneNumber' | 'sector')[] {
    const missing: ('dni' | 'phoneNumber' | 'sector')[] = [];
    if (!/^\d{8}$/.test(this.#dni)) missing.push('dni');
    const mobile = this.#phoneNumber.replace(/[\s()-]/g, '');
    if (!/^(?:\+?51)?9\d{8}$/.test(mobile) || this.#phoneNumber.length > 15)
      missing.push('phoneNumber');
    if (!this.#sector || this.#sector.length > 100) missing.push('sector');
    return missing;
  }

  get firstName(): string {
    return this.#firstName;
  }
  get lastName(): string {
    return this.#lastName;
  }
  get fullName(): string {
    return [this.#firstName, this.#lastName].filter(Boolean).join(' ');
  }

  updateName(firstName: string, lastName: string): void {
    const first = firstName.trim();
    const last = lastName.trim();
    if (!first || !last || first.length > 100 || last.length > 100) {
      throw new Error('profiles.errors.name');
    }
    this.#firstName = first;
    this.#lastName = last;
  }

  get userId(): number {
    return this.#userId;
  }

  get phoneNumber(): string {
    return this.#phoneNumber;
  }

  get email(): string {
    return this.#email;
  }

  updatePhoneNumber(value: string): void {
    const phoneNumber = value.trim();
    if (phoneNumber.length > 15) {
      throw new Error('profiles.errors.phone');
    }
    this.#phoneNumber = phoneNumber;
  }
}
