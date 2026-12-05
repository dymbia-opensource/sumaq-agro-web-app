import { BaseResource, BaseResponse } from '../../../shared/infrastructure/base-response';

/**
 * Resource representation of a pest report exchanged with the API.
 */
export interface PestReportResource extends BaseResource {
  id: number;
  plotId: number;
  plotName: string;
  reporterId: number;
  description: string;
  severity: string;
  status: string;
  photo: string;
  clientSyncId: string;
}

/**
 * Response envelope for pest reports collection queries.
 */
export interface PestReportsResponse extends BaseResponse {
  reports: PestReportResource[];
}
