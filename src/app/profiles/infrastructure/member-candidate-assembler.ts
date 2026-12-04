import { MemberCandidate } from '../domain/model/member-candidate';
import { MemberCandidateResource } from './member-candidate-response';

export class MemberCandidateAssembler {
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
