import { HttpClient, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../../environments/environment';
import { FarmerProfile } from '../../domain/model/entities/farmer-profile.entity';
import { FarmerProfilesApiEndpoint } from './farmer-profiles.endpoint';

describe('FarmerProfilesApiEndpoint', () => {
  let http: HttpTestingController;
  let endpoint: FarmerProfilesApiEndpoint;
  const url =
    environment.platformProviderApiBaseUrl + environment.platformProviderProfilesEndpointPath;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    endpoint = new FarmerProfilesApiEndpoint(TestBed.inject(HttpClient));
  });

  afterEach(() => {
    http.verify();
  });

  it('uses the profile ID, sends editable fields only and exposes Spring validation errors', () => {
    const resource = {
      id: 12,
      userId: 5,
      firstName: 'Pedro',
      lastName: 'García',
      phoneNumber: null,
      email: 'profile@example.com',
    };

    const result = jasmine.createSpy<(profile: FarmerProfile) => void>('result');
    endpoint.getByUser(5).subscribe(result);
    const get = http.expectOne(url + '?userId=5');
    expect(get.request.method).toBe('GET');
    get.flush([resource]);
    const profile = result.calls.mostRecent().args[0];
    expect(profile.phoneNumber).toBe('');
    profile.updatePhoneNumber('987654321');

    const onError = jasmine.createSpy<(error: Error) => void>('onError');
    endpoint.update(profile).subscribe({ error: onError });
    const patch = http.expectOne(url + '/12');
    expect(patch.request.method).toBe('PATCH');
    expect(patch.request.body).toEqual({
      firstName: 'Pedro',
      lastName: 'García',
      phoneNumber: '987654321',
      dni: '',
      sector: '',
    });
    patch.flush(
      { details: 'Campo phoneNumber: valor inválido' },
      {
        status: 400,
        statusText: 'Bad Request',
      },
    );
    expect(onError).toHaveBeenCalledWith(new Error('Campo phoneNumber: valor inválido'));
  });
});
