import { requireId, requireText, requireDate, requireChoice } from '../validation';
import { BaseEntity } from '../../../../shared/domain/model/base-entity';

/**
 * Properties required to instantiate a {@link FieldInspection}.
 */
export interface FieldInspectionProps {
  id?: number | string;
  reportId: number;
  plotId: number;
  scheduledAt: string;
  notes?: string;
  status?: 'SCHEDULED' | 'COMPLETED';
  completedAt?: string | null;
  inspectorUserId?: number | null;
}

/**
 * Domain entity representing an agronomist technical on-site visit to inspect a reported issue.
 */
export class FieldInspection extends BaseEntity {
  readonly plotId: number;
  #reportId: number;
  #scheduledAt: string;
  #notes: string;
  #status: 'SCHEDULED' | 'COMPLETED';
  #completedAt: string | null;
  #inspectorUserId: number | null;

  /**
   * Initializes a new instance of the {@link FieldInspection} class.
   *
   * @param props - Field inspection properties.
   */
  constructor(props: FieldInspectionProps) {
    super({ id: props.id ?? 0 });
    requireId(props.reportId);
    requireId(props.plotId);
    this.plotId = props.plotId;
    requireDate(props.scheduledAt);
    requireChoice(props.status ?? 'SCHEDULED', ['SCHEDULED', 'COMPLETED']);
    if (props.status === 'COMPLETED') {
      requireDate(props.completedAt ?? '');
      requireId(props.inspectorUserId ?? 0);
      requireText(props.notes ?? '', 10);
      if (Date.parse(props.completedAt!) < Date.parse(props.scheduledAt))
        throw new Error('crop.errors.invalid-data');
    }
    this.#reportId = props.reportId;
    this.#scheduledAt = props.scheduledAt;
    this.#notes = props.notes ?? '';
    this.#status = props.status ?? 'SCHEDULED';
    this.#completedAt = props.completedAt ?? null;
    this.#inspectorUserId = props.inspectorUserId ?? null;
  }

  /** Gets the related pest report identifier. */
  get reportId(): number {
    return this.#reportId;
  }

  /** Gets the scheduled date and time for the technical visit. */
  get scheduledAt(): string {
    return this.#scheduledAt;
  }

  /** Gets technical diagnosis notes or agronomist recommendations. */
  get notes(): string {
    return this.#notes;
  }
  get status(): 'SCHEDULED' | 'COMPLETED' {
    return this.#status;
  }
  get completedAt(): string | null {
    return this.#completedAt;
  }
  get inspectorUserId(): number | null {
    return this.#inspectorUserId;
  }
}
