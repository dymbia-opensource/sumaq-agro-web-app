import { BaseResource, BaseResponse } from '../../../shared/infrastructure/base-response';

/**
 * Resource representation of a satellite observation exchanged with the API.
 */
export interface SatelliteObservationResource extends BaseResource {
  id: number;
  plotId: number;
  capturedAt: string;
  source: string;
  ndviMean: number | null;
  ndwiMean: number | null;
  surfaceTempKelvin: number | null;
  cloudCoveragePercent: number | null;
}

/**
 * Response envelope for satellite observations collection queries.
 */
export interface SatelliteObservationsResponse extends BaseResponse {
  observations: SatelliteObservationResource[];
}
