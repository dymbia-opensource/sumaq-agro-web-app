import { BaseApi } from '../../shared/infrastructure/base-api';
import { SatelliteIndex } from '../domain/model/satellite-index';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { todayInLima } from '../../shared/infrastructure/api-date';
import { IssueTechnicalPrescriptionCommand } from '../domain/model/issue-technical-prescription.command';
import { RecordPestReportCommand } from '../domain/model/record-pest-report.command';
import { RequestSatelliteObservationImportCommand } from '../domain/model/request-satellite-observation-import.command';
import { ScheduleFieldInspectionCommand } from '../domain/model/schedule-field-inspection.command';
import { PestReport } from '../domain/model/pest-report.entity';
import { RegionalBulletin } from '../domain/model/regional-bulletin';
import { AgroclimaticAlertsApiEndpoint } from './agroclimatic-alert-api-endpoint';
import { ClimateForecastsApiEndpoint } from './climate-forecast-api-endpoint';
import { FieldInspectionsApiEndpoint } from './field-inspection-api-endpoint';
import { PestReportsApiEndpoint } from './pest-report-api-endpoint';
import { SatelliteObservationsApiEndpoint } from './satellite-observation-api-endpoint';
import { TechnicalPrescriptionsApiEndpoint } from './technical-prescription-api-endpoint';

@Injectable({ providedIn: 'root' })
export class CropApi extends BaseApi {
  /**
   * Today in the time zone of the fields.
   * @returns The date as `YYYY-MM-DD`.
   */
  today = (): string => todayInLima();

  private readonly http = inject(HttpClient);
  private readonly alerts = new AgroclimaticAlertsApiEndpoint(this.http);
  private readonly forecasts = new ClimateForecastsApiEndpoint(this.http);
  private readonly reports = new PestReportsApiEndpoint(this.http);
  private readonly inspections = new FieldInspectionsApiEndpoint(this.http);
  private readonly observations = new SatelliteObservationsApiEndpoint(this.http);
  private readonly prescriptions = new TechnicalPrescriptionsApiEndpoint(this.http);
  private readonly bulletinsUrl = environment.platformProviderApiBaseUrl + '/regional-bulletins';

  getSatelliteImagery = (plotId: number, observationId: number) =>
    this.observations.getImagery(plotId, observationId);
  getSatelliteTile = (
    plotId: number,
    observationId: number,
    index: SatelliteIndex,
    zoom: number,
    x: number,
    y: number,
  ) => this.observations.getTile(plotId, observationId, index, zoom, x, y);

  getObservationsByPlot = (plotId: number) => this.observations.getByPlot(plotId);
  requestObservationImport = (command: RequestSatelliteObservationImportCommand) =>
    this.observations.requestImport(command);
  importObservation = (plotId: number, start: string, end: string) =>
    this.observations.importLatest(plotId, start, end);

  getPestReportsByPlot = (plotId: number) => this.reports.getByPlot(plotId);
  getPestReport = (id: number) => this.reports.getById(id);
  recordReport = (command: RecordPestReportCommand) => this.reports.create(new PestReport(command));
  deleteReport = (id: number) => this.reports.delete(id);

  getInspectionsByPlot = (plotId: number) => this.inspections.getByPlot(plotId);
  scheduleInspection = (command: ScheduleFieldInspectionCommand, agronomistId: number) =>
    this.inspections.schedule(command, agronomistId);
  completeInspection = (id: number, findings: string) => this.inspections.complete(id, findings);

  getPrescriptionsByPlot = (plotId: number) => this.prescriptions.getByPlot(plotId);
  issuePrescription = (command: IssueTechnicalPrescriptionCommand) =>
    this.prescriptions.issue(command);
  applyPrescription = (id: number) => this.prescriptions.apply(id);

  getAlertsByRegion = (region: string) => this.alerts.getByRegion(region);
  getForecastsByRegion = (region: string) => this.forecasts.getByRegion(region);
  importForecasts = (plotId: number) => this.forecasts.importForPlot(plotId);
  getBulletinsByRegion = (region: string) =>
    this.http.get<RegionalBulletin[]>(this.bulletinsUrl, {
      params: { region },
    });
  publishBulletin = (body: Omit<RegionalBulletin, 'id' | 'publishedAt'>) =>
    this.http.post<RegionalBulletin>(this.bulletinsUrl, body);
}
