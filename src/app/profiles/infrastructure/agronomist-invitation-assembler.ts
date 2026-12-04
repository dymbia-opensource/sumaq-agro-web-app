import { AgronomistInvitation } from '../domain/model/agronomist-invitation.entity';
import { AgronomistInvitationResource } from './agronomist-invitation-response';

export class AgronomistInvitationAssembler {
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
