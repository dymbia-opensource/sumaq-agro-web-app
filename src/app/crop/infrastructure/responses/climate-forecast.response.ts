import { BaseResource, BaseResponse } from '../../../shared/infrastructure/base-response';

/**
 * Resource representation of a climate forecast exchanged with the API.
 */
export interface ClimateForecastResource extends BaseResource {
  id: number;
  region: string;
  temperatureCelsius: number;
  rainChance: number;
  forecastDate: string;
  source: string;
}

/**
 * Response envelope for climate forecasts collection queries.
 */
export interface ClimateForecastsResponse extends BaseResponse {
  forecasts: ClimateForecastResource[];
}
