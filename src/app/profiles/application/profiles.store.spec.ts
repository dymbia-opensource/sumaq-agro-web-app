import { TestBed } from '@angular/core/testing';
import { of, Subject } from 'rxjs';
import { UpdateFarmerAccountCommand } from '../domain/model/commands/update-farmer-account.command';
import { FarmerProfile } from '../domain/model/entities/farmer-profile.entity';
import { ProfilesApi } from '../infrastructure/profiles-api';
import { ProfilesStore } from './profiles.store';

describe('ProfilesStore farmer contact persistence', () => {
  let store: ProfilesStore;
  let response: Subject<FarmerProfile>;
  let original: FarmerProfile;
  let api: jasmine.SpyObj<Pick<ProfilesApi, 'getFarmerProfile' | 'updateFarmerProfile'>>;

  const command = () =>
    new UpdateFarmerAccountCommand({
      firstName: 'Pedro',
      lastName: 'García',
      phoneNumber: '987654321',
    });

  beforeEach(() => {
    original = new FarmerProfile({
      id: 1,
      userId: 1,
      phoneNumber: '912345678',
      email: 'old@example.com',
    });
    response = new Subject<FarmerProfile>();
    api = jasmine.createSpyObj<Pick<ProfilesApi, 'getFarmerProfile' | 'updateFarmerProfile'>>(
      'ProfilesApi',
      ['getFarmerProfile', 'updateFarmerProfile'],
    );
    api.getFarmerProfile.and.returnValue(of(original));
    api.updateFarmerProfile.and.returnValue(response);
    TestBed.configureTestingModule({
      providers: [ProfilesStore, { provide: ProfilesApi, useValue: api }],
    });
    store = TestBed.inject(ProfilesStore);
    store.loadFarmerProfile(1);
  });

  it('confirms only after the API returns and does not change the loaded profile while pending', () => {
    store.saveAccount(command());
    expect(store.saving()).toBe(true);
    expect(store.contactSaved()).toBe(false);
    expect(store.profile()?.email).toBe('old@example.com');
    response.next(api.updateFarmerProfile.calls.mostRecent().args[0]);
    response.complete();
    expect(store.contactSaved()).toBe(true);
    expect(store.profile()?.phoneNumber).toBe('987654321');
    expect(store.profile()?.email).toBe('old@example.com');
    expect(store.saving()).toBe(false);
  });

  it('keeps the original profile and reports failure when the API rejects the update', () => {
    store.saveAccount(command());
    response.error(new Error('Connection failed'));
    expect(store.contactSaved()).toBe(false);
    expect(store.profile()).toBe(original);
    expect(original.email).toBe('old@example.com');
    // The view shows a translated message, never the raw HTTP error.
    expect(store.error()).toBe('profiles.errors.save');
    expect(store.saving()).toBe(false);
  });

  it('does not submit a second update while one is pending', () => {
    store.saveAccount(command());
    store.saveAccount(command());
    expect(api.updateFarmerProfile).toHaveBeenCalledTimes(1);
  });

  it('rejects invalid input without mutating the original profile or sending a request', () => {
    store.saveAccount(
      new UpdateFarmerAccountCommand({
        firstName: 'Pedro',
        lastName: 'García',
        phoneNumber: '1234567890123456',
      }),
    );
    expect(api.updateFarmerProfile).not.toHaveBeenCalled();
    expect(original.phoneNumber).toBe('912345678');
    expect(store.contactSaved()).toBe(false);
    expect(store.error()).toBeTruthy();
  });

  it('persists names and contact together', () => {
    store.saveAccount(
      new UpdateFarmerAccountCommand({
        firstName: '  María José ',
        lastName: ' Quispe Rojas ',
        phoneNumber: '987654321',
      }),
    );
    const outgoing = api.updateFarmerProfile.calls.mostRecent().args[0];
    expect(outgoing.firstName).toBe('María José');
    expect(outgoing.lastName).toBe('Quispe Rojas');
    expect(store.profile()?.fullName).toBe('');
    response.next(outgoing);
    response.complete();
    expect(store.profile()?.fullName).toBe('María José Quispe Rojas');
    expect(store.profile()?.email).toBe('old@example.com');
    expect(store.contactSaved()).toBe(true);
  });

  it('does not persist whitespace-only names or change the existing profile', () => {
    store.saveAccount(
      new UpdateFarmerAccountCommand({
        firstName: ' ',
        lastName: 'Quispe',
        phoneNumber: '987654321',
      }),
    );
    expect(api.updateFarmerProfile).not.toHaveBeenCalled();
    expect(store.profile()).toBe(original);
    expect(store.profile()?.email).toBe('old@example.com');
    expect(store.contactSaved()).toBe(false);
  });
});
