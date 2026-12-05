import { BaseEntity } from '../../../../shared/domain/model/base-entity';

export enum PlotStatus {
  WITHOUT_POLYGON = 'WITHOUT_POLYGON', // polygon not drawn yet
  ACTIVE_MONITORING = 'ACTIVE_MONITORING', // polygon linked to AgroMonitoring
}

export enum SoilTexture {
  SANDY = 'SANDY',
  LOAMY = 'LOAMY',
  CLAY = 'CLAY',
  SILTY = 'SILTY',
  SANDY_LOAM = 'SANDY_LOAM',
  CLAY_LOAM = 'CLAY_LOAM',
}

/** A point of the plot polygon. */
export class GeoCoordinate {
  #latitude: number;
  #longitude: number;

  constructor(latitude: number, longitude: number) {
    this.#latitude = latitude;
    this.#longitude = longitude;
  }

  get latitude(): number {
    return this.#latitude;
  }

  set latitude(value: number) {
    this.#latitude = value;
  }

  get longitude(): number {
    return this.#longitude;
  }

  set longitude(value: number) {
    this.#longitude = value;
  }
}

/** First soil analysis of the plot. */
export class SoilBaseline {
  #ph: number;
  #texture: SoilTexture;
  #organicMatterPercentage: number;
  #recordedAt: Date;

  constructor(props: {
    ph: number;
    texture: SoilTexture;
    organicMatterPercentage: number;
    recordedAt: Date;
  }) {
    this.#ph = props.ph;
    this.#texture = props.texture;
    this.#organicMatterPercentage = props.organicMatterPercentage;
    this.#recordedAt = props.recordedAt;
  }

  get ph(): number {
    return this.#ph;
  }

  set ph(value: number) {
    this.#ph = value;
  }

  get texture(): SoilTexture {
    return this.#texture;
  }

  set texture(value: SoilTexture) {
    this.#texture = value;
  }

  get organicMatterPercentage(): number {
    return this.#organicMatterPercentage;
  }

  set organicMatterPercentage(value: number) {
    this.#organicMatterPercentage = value;
  }

  get recordedAt(): Date {
    return this.#recordedAt;
  }

  set recordedAt(value: Date) {
    this.#recordedAt = value;
  }
}

/** Plot of a producer, with its GPS polygon and soil analysis. */
export class FieldPlot extends BaseEntity {
  #ownerUserId: number;
  #name: string;
  #region: string;
  #status: PlotStatus;
  #boundary: GeoCoordinate[];
  #areaHectares: number;
  #agroMonitoringPolygonId: string | null;
  #soilBaseline: SoilBaseline | null;

  constructor(props: {
    id: number;
    ownerUserId: number;
    name: string;
    region: string;
    status?: PlotStatus;
    boundary?: GeoCoordinate[];
    areaHectares?: number;
    agroMonitoringPolygonId?: string | null;
    soilBaseline?: SoilBaseline | null;
  }) {
    super({ id: props.id });
    this.#ownerUserId = props.ownerUserId;
    this.#name = props.name;
    this.#region = props.region;
    this.#status = props.status ?? PlotStatus.WITHOUT_POLYGON;
    this.#boundary = props.boundary ?? [];
    this.#areaHectares = props.areaHectares ?? 0;
    this.#agroMonitoringPolygonId = props.agroMonitoringPolygonId ?? null;
    this.#soilBaseline = props.soilBaseline ?? null;
  }

  get ownerUserId(): number {
    return this.#ownerUserId;
  }

  set ownerUserId(value: number) {
    this.#ownerUserId = value;
  }

  get name(): string {
    return this.#name;
  }

  set name(value: string) {
    this.#name = value;
  }

  get region(): string {
    return this.#region;
  }

  set region(value: string) {
    this.#region = value;
  }

  get status(): PlotStatus {
    return this.#status;
  }

  set status(value: PlotStatus) {
    this.#status = value;
  }

  get boundary(): GeoCoordinate[] {
    return this.#boundary;
  }

  set boundary(value: GeoCoordinate[]) {
    this.#boundary = value;
  }

  get areaHectares(): number {
    return this.#areaHectares;
  }

  set areaHectares(value: number) {
    this.#areaHectares = value;
  }

  get agroMonitoringPolygonId(): string | null {
    return this.#agroMonitoringPolygonId;
  }

  set agroMonitoringPolygonId(value: string | null) {
    this.#agroMonitoringPolygonId = value;
  }

  /** null until the soil analysis is recorded. */
  get soilBaseline(): SoilBaseline | null {
    return this.#soilBaseline;
  }

  set soilBaseline(value: SoilBaseline | null) {
    this.#soilBaseline = value;
  }

  /** At least 3 points. Crop Health also uses it. */
  hasPolygon(): boolean {
    return this.#boundary.length >= 3;
  }

  isMonitored(): boolean {
    return this.#status === PlotStatus.ACTIVE_MONITORING;
  }
}
