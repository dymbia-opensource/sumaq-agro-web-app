import { AgronomistInvitation } from '../../domain/model/entities/agronomist-invitation.entity';
import { AgronomistInvitationResource } from '../responses/agronomist-invitation.response';

/**
 * Maps agronomist invitation resources from the API to domain entities.
 */
export class AgronomistInvitationAssembler {
  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource(resource: AgronomistInvitationResource): AgronomistInvitation {
    return new AgronomistInvitation({
      id: resource.id,
      email: resource.email,
      status: resource.status,
      sentAt: new Date(resource.sentAt),
      agronomistUserId: resource.agronomistUserId ?? null,
    });
  }
}
