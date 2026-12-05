import { requireText, requireDate, requireChoice } from '../validation';
import { BaseEntity } from '../../../../shared/domain/model/base-entity';

/**
 * Properties required to create or hydrate an {@link AgroclimaticAlert}.
 */
export interface AgroclimaticAlertProps {
  id?: number | string;
  title: string;
  description: string;
  severity?: string;
  region: string;
  issuedAt?: string;
  source?: string;
}

/**
 * Domain entity representing an agroclimatic alert emitted by meteorological services.
 *
 * @remarks
 * Alerts can warn producers about frosts, heatwaves, or unexpected heavy rains.
 */
export class AgroclimaticAlert extends BaseEntity {
  #title: string;
  #description: string;
  #severity: string;
  #region: string;
  #issuedAt: string;
  #source: string;

  /**
   * Initializes a new instance of the {@link AgroclimaticAlert} class.
   *
   * @param props - Properties to initialize the entity.
   */
  constructor(props: AgroclimaticAlertProps) {
    super({ id: props.id ?? 0 });
    requireText(props.title);
    requireText(props.description);
    requireText(props.region);
    requireChoice(props.severity ?? 'LOW', ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
    if (props.issuedAt !== undefined) requireDate(props.issuedAt);
    this.#title = props.title;
    this.#description = props.description;
    this.#severity = props.severity ?? 'LOW';
    this.#region = props.region;
    this.#issuedAt = props.issuedAt ?? new Date().toISOString();
    this.#source = props.source ?? 'SENAMHI';
  }

  /** Gets the headline or title of the alert. */
  get title(): string {
    return this.#title;
  }

  /** Gets the detailed description and protective guidelines. */
  get description(): string {
    return this.#description;
  }

  /** Gets the severity level (LOW, MEDIUM, HIGH, CRITICAL). */
  get severity(): string {
    return this.#severity;
  }

  /** Gets the affected geographic valley or region. */
  get region(): string {
    return this.#region;
  }

  /** Gets the timestamp when the alert was published. */
  get issuedAt(): string {
    return this.#issuedAt;
  }

  /** Gets the authority or data source that generated the alert. */
  get source(): string {
    return this.#source;
  }
}
