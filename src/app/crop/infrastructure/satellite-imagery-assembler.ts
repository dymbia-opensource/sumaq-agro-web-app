import { SatelliteImagery } from '../domain/model/satellite-imagery.entity';
import { SatelliteImageryResource } from './satellite-imagery-response';

export class SatelliteImageryAssembler {
  toEntityFromResource(resource: SatelliteImageryResource): SatelliteImagery {
    return new SatelliteImagery(resource);
  }
}
