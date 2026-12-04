/**
 * Base class for the domain entities of every bounded context.
 *
 * @remarks
 * It only holds the identity of the entity. Each entity adds its own state
 * and behavior.
 */
export class BaseEntity {
  #id: number | string;

  /**
   * Creates the entity with its identifier.
   * @param props - Identity of the entity.
   */
  constructor(props: { id: number | string }) {
    this.#id = props.id;
  }

  /** Identifier of the entity. */
  get id(): number | string {
    return this.#id;
  }

  set id(value: number | string) {
    this.#id = value;
  }
}
