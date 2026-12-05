import { BaseResource, BaseResponse } from '../../../shared/infrastructure/base-response';

/**
 * Resource representation of a agroclimatic alert exchanged with the API.
 */
export interface AgroclimaticAlertResource extends BaseResource {
  id: number;
  title: string;
  description: string;
  severity: string;
  region: string;
  issuedAt: string;
  source: string;
}

/**
 * Response envelope for agroclimatic alerts collection queries.
 */
export interface AgroclimaticAlertsResponse extends BaseResponse {
  alerts: AgroclimaticAlertResource[];
}
