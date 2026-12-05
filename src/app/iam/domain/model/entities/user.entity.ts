import { BaseEntity } from '../../../../shared/domain/model/base-entity';
import { UserRole } from './user-role';

/**
 * Represents an account of the IAM context.
 */
export class User extends BaseEntity {
  readonly #email: string;
  readonly #fullName: string;
  readonly #roles: readonly UserRole[];

  /**
   * Creates a new user entity.
   * @param props - Initialization values.
   */
  constructor(props: {
    id: number;
    email: string;
    fullName?: string | null;
    roles: readonly UserRole[];
  }) {
    super({ id: props.id });
    this.#email = props.email.trim();
    this.#fullName = props.fullName?.trim() ?? '';
    this.#roles = Object.freeze([...new Set(props.roles)]);
  }

  /** Email the user signs in with. */
  get email(): string {
    return this.#email;
  }

  /** Name of the profile of the user; empty when unknown. */
  get fullName(): string {
    return this.#fullName;
  }

  /** Roles granted to the user. */
  get roles(): readonly UserRole[] {
    return this.#roles;
  }

  /**
   * Checks whether the user has a role.
   * @param role - Role to check.
   * @returns True if the user has the role.
   */
  hasRole(role: UserRole): boolean {
    return this.#roles.includes(role);
  }
}
