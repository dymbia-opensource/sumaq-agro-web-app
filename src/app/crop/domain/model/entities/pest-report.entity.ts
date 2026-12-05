import { requireId, requireText, requireChoice } from '../validation';
import { BaseEntity } from '../../../../shared/domain/model/base-entity';

/**
 * Properties required to instantiate a {@link PestReport}.
 */
export interface PestReportProps {
  id?: number | string;
  plotId: number;
  plotName?: string;
  reporterId: number;
  description: string;
  severity?: string;
  status?: string;
  photo?: string;
  clientSyncId?: string;
}

/**
 * Domain entity representing an incidence of pest or phytosanitary disease reported in a plot.
 */
export class PestReport extends BaseEntity {
  #plotId: number;
  #plotName: string;
  #reporterId: number;
  #description: string;
  #severity: string;
  #status: string;
  #photo: string;
  #clientSyncId: string;

  /**
   * Initializes a new instance of the {@link PestReport} class.
   *
   * @param props - Pest report data.
   */
  constructor(props: PestReportProps) {
    super({ id: props.id ?? 0 });
    requireId(props.plotId);
    requireId(props.reporterId);
    requireText(props.description, 10);
    requireChoice(props.severity ?? 'MEDIUM', ['LOW', 'MEDIUM', 'HIGH', 'SEVERE']);
    requireChoice(props.status ?? 'PENDING', ['PENDING', 'INSPECTED', 'RESOLVED']);
    if (props.photo && !/^https?:\/\/\S+$/.test(props.photo))
      throw new Error('crop.errors.invalid-data');
    this.#plotId = props.plotId;
    this.#plotName = props.plotName ?? '';
    this.#reporterId = props.reporterId;
    this.#description = props.description;
    this.#severity = props.severity ?? 'MEDIUM';
    this.#status = props.status ?? 'PENDING';
    this.#photo = props.photo ?? '';
    this.#clientSyncId = props.clientSyncId ?? '';
  }

  /** Gets the plot identifier where the pest was detected. */
  get plotId(): number {
    return this.#plotId;
  }

  /** Gets the descriptive name of the plot. */
  get plotName(): string {
    return this.#plotName;
  }

  /** Gets the user ID of the producer or technician who filed the report. */
  get reporterId(): number {
    return this.#reporterId;
  }

  /** Gets the descriptive observations of symptoms. */
  get description(): string {
    return this.#description;
  }

  /** Gets the severity degree (LOW, MEDIUM, HIGH, SEVERE). */
  get severity(): string {
    return this.#severity;
  }

  /** Gets the workflow status (PENDING, INSPECTED, RESOLVED). */
  get status(): string {
    return this.#status;
  }

  /** Gets the URL or base64 evidence picture. */
  get photo(): string {
    return this.#photo;
  }

  /** Gets the client-side UUID used for offline synchronization. */
  get clientSyncId(): string {
    return this.#clientSyncId;
  }
  markInspected(): void {
    if (this.#status !== 'PENDING') throw new Error('crop.errors.invalid-transition');
    this.#status = 'INSPECTED';
  }
  resolve(): void {
    if (this.#status !== 'INSPECTED') throw new Error('crop.errors.invalid-transition');
    this.#status = 'RESOLVED';
  }
}
