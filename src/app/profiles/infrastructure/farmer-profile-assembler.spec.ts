import { FarmerProfileAssembler } from './farmer-profile-assembler';

describe('FarmerProfileAssembler', () => {
  it('loads a profile without a phone number or name fields', () => {
    const profile = new FarmerProfileAssembler().toEntityFromResource({
      id: 1,
      userId: 1,
      phoneNumber: null,
      email: 'old@example.com',
    });
    expect(profile.firstName).toBe('');
    expect(profile.lastName).toBe('');
    expect(profile.fullName).toBe('');
    expect(profile.phoneNumber).toBe('');
  });
});
