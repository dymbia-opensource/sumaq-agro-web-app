import { FarmerProfile } from '../../domain/model/entities/farmer-profile.entity';
import { FarmerProfileResource } from '../responses/farmer-profile.response';

/**
 * Maps farmer profile resources from the API to domain entities.
 */
export class FarmerProfileAssembler {
  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource(resource: FarmerProfileResource): FarmerProfile {
    return new FarmerProfile({
      ...resource,
      phoneNumber: resource.phoneNumber ?? '',
      email: resource.email ?? '',
      dni: resource.dni ?? '',
      sector: resource.sector ?? '',
    });
  }
}
