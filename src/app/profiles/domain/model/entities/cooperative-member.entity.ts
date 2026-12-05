import { BaseEntity } from '../../../../shared/domain/model/base-entity';

/** Origin information exposed by Profiles for a member's registered plots. */
export interface MemberPlot {
  id: number;
  name: string;
  region: string;
  coordinates: string;
  campaignId: number;
  variety: string;
  cropType: 'ANDEAN_POTATO' | 'SPECIALTY_COFFEE';
}

/** Read model of a cooperative member used by the institutional dashboard. */
export class CooperativeMember extends BaseEntity {
  /** Linked account; absent legacy links never imply equality with the membership ID. */
  readonly userId: number | null;
  /** Plot references owned by this member, supplied by the Profiles read model. */
  readonly dni: string;
  readonly phone: string;
  readonly community: string;
  readonly plots: MemberPlot[];
  readonly #cooperativeId: number;
  readonly #fullName: string;
  readonly #active: boolean;

  constructor(props: {
    id: number;
    cooperativeId: number;
    fullName: string;
    active: boolean;
    userId?: number | null;
    dni?: string;
    phone?: string;
    community?: string;
    plots?: MemberPlot[];
  }) {
    super({ id: props.id });
    this.#cooperativeId = props.cooperativeId;
    this.#fullName = props.fullName;
    this.#active = props.active;
    this.userId = props.userId ?? null;
    this.dni = props.dni ?? '';
    this.phone = props.phone ?? '';
    this.community = props.community ?? '';
    this.plots = props.plots ?? [];
  }

  get cooperativeId(): number {
    return this.#cooperativeId;
  }
  get fullName(): string {
    return this.#fullName;
  }
  /** Display name used by member selectors in other contexts. */
  get name(): string {
    return this.#fullName;
  }
  get active(): boolean {
    return this.#active;
  }
}
