import { SatelliteImagery } from '../../domain/model/entities/satellite-imagery.entity';
import { SatelliteImageryResource } from '../responses/satellite-imagery.response';

/**
 * Maps satellite imagery resources from the API to domain entities.
 */
export class SatelliteImageryAssembler {
  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource(resource: SatelliteImageryResource): SatelliteImagery {
    return new SatelliteImagery(resource);
  }
}
