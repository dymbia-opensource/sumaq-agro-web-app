import { SatelliteIndex } from '../../domain/model/valueobjects/satellite-index';

/**
 * Resource representation of a satellite imagery exchanged with the API.
 */
export interface SatelliteImageryResource {
  observationId: number;
  plotId: number;
  capturedAt: string;
  source: string;
  availableIndices: SatelliteIndex[];
}
