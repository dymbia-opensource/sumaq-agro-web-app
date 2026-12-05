import { MemberCandidate } from '../../domain/model/entities/member-candidate';
import { MemberCandidateResource } from '../responses/member-candidate.response';

/**
 * Maps member candidate resources from the API to domain entities.
 */
export class MemberCandidateAssembler {
  /**
   * Converts a resource to a domain entity.
   * @param resource - The resource to convert.
   * @returns The converted entity.
   */
  toEntityFromResource(resource: MemberCandidateResource): MemberCandidate {
    return {
      userId: resource.userId,
      email: resource.email,
      firstName: resource.firstName ?? '',
      lastName: resource.lastName ?? '',
      dni: resource.dni ?? '',
      phoneNumber: resource.phoneNumber ?? '',
      sector: resource.sector ?? '',
      alreadyMember: resource.alreadyMember,
    };
  }
}
