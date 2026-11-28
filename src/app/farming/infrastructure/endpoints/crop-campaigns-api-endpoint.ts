import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable, switchMap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { BaseApiEndpoint } from '../../../shared/infrastructure/base-api-endpoint';
import { CropCampaign } from '../../domain/model/entities/crop-campaign.entity';
import { CropCampaignAssembler } from '../assemblers/crop-campaign-assembler';
import { CropCampaignResource, CropCampaignsResponse } from '../responses/crop-campaigns-response';

/** HTTP endpoint for the crop campaigns resource (`/crop-campaigns`). */
export class CropCampaignsApiEndpoint extends BaseApiEndpoint<
  CropCampaign,
  CropCampaignResource,
  CropCampaignsResponse,
  CropCampaignAssembler
> {
  constructor(http: HttpClient) {
    super(
      http,
      `${environment.platformProviderApiBaseUrl}${environment.platformProviderCropCampaignsEndpointPath}`,
      new CropCampaignAssembler(),
    );
  }

  /**
   * Loads the campaigns of one plot, which the API serves as a sub-resource of
   * the plot (`/field-plots/{id}/crop-campaigns`).
   *
   * @param plotId - Plot where the campaigns take place.
   */
  getByPlot(plotId: number): Observable<CropCampaign[]> {
    const url = `${environment.platformProviderApiBaseUrl}${environment.platformProviderFieldPlotsEndpointPath}/${plotId}/crop-campaigns`;

    return this.http.get<CropCampaignsResponse | CropCampaignResource[]>(url).pipe(
      map((response) => this.toEntities(response)),
      catchError(this.handleError('Failed to fetch the campaigns of the plot')),
    );
  }

  override create(campaign: CropCampaign): Observable<CropCampaign> {
    /* eslint-disable @typescript-eslint/no-unused-vars -- id and status are set by the API */
    const { id, status, ...body } = this.assembler.toResourceFromEntity(campaign);
    /* eslint-enable @typescript-eslint/no-unused-vars */
    return this.http
      .post<CropCampaignResource>(this.endpointUrl, body)
      .pipe(map(this.assembler.toEntityFromResource));
  }

  override update(campaign: CropCampaign, id: number | string): Observable<CropCampaign> {
    const { cropType, seedVariety, customSeedVariety, sowingDate } =
      this.assembler.toResourceFromEntity(campaign);
    return this.http
      .patch<CropCampaignResource>(this.endpointUrl + '/' + id, {
        cropType,
        seedVariety,
        customSeedVariety,
        ...(sowingDate ? { sowingDate } : {}),
      })
      .pipe(map(this.assembler.toEntityFromResource));
  }

  close(id: number): Observable<CropCampaign> {
    return this.http
      .post(this.endpointUrl + '/' + id + '/closures', null)
      .pipe(switchMap(() => this.getById(id)));
  }
}
