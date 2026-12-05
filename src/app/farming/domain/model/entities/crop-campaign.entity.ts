import { BaseEntity } from '../../../../shared/domain/model/base-entity';

export enum CropType {
  ANDEAN_POTATO = 'ANDEAN_POTATO',
  SPECIALTY_COFFEE = 'SPECIALTY_COFFEE',
}

export enum CampaignStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  FINISHED = 'FINISHED',
}

/** Crop campaign of a plot (crop, seed variety and sowing date). */
export class CropCampaign extends BaseEntity {
  #plotId: number;
  #season: string;
  #cropType: CropType;
  #seedVariety: string;
  #customSeedVariety: boolean;
  #sowingDate: Date | null;
  #status: CampaignStatus;

  constructor(props: {
    id: number;
    plotId: number;
    season: string;
    cropType: CropType;
    seedVariety: string;
    customSeedVariety?: boolean;
    sowingDate?: Date | null;
    status?: CampaignStatus;
  }) {
    super({ id: props.id });
    this.#plotId = props.plotId;
    this.#season = props.season;
    this.#cropType = props.cropType;
    this.#seedVariety = props.seedVariety;
    this.#customSeedVariety = props.customSeedVariety ?? false;
    this.#sowingDate = props.sowingDate ?? null;
    this.#status = props.status ?? CampaignStatus.IN_PROGRESS;
  }

  get plotId(): number {
    return this.#plotId;
  }

  set plotId(value: number) {
    this.#plotId = value;
  }

  /** e.g. 2026-I */
  get season(): string {
    return this.#season;
  }

  set season(value: string) {
    this.#season = value;
  }

  get cropType(): CropType {
    return this.#cropType;
  }

  set cropType(value: CropType) {
    this.#cropType = value;
  }

  get seedVariety(): string {
    return this.#seedVariety;
  }

  set seedVariety(value: string) {
    this.#seedVariety = value;
  }

  /** The producer typed a variety that is not in the list. */
  get customSeedVariety(): boolean {
    return this.#customSeedVariety;
  }

  set customSeedVariety(value: boolean) {
    this.#customSeedVariety = value;
  }

  get sowingDate(): Date | null {
    return this.#sowingDate;
  }

  set sowingDate(value: Date | null) {
    this.#sowingDate = value;
  }

  get status(): CampaignStatus {
    return this.#status;
  }

  set status(value: CampaignStatus) {
    this.#status = value;
  }

  isActive(): boolean {
    return this.#status === CampaignStatus.IN_PROGRESS;
  }
}
