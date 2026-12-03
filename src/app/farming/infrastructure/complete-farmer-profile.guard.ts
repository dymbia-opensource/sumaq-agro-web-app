import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { IamStore } from '../../iam/application/iam.store';
import { ProfilesApi } from '../../profiles/infrastructure/profiles-api';

/** Requires saved producer contact data before opening a new plot, including direct URLs. */
export const completeFarmerProfileGuard: CanActivateFn = () => {
  const session = inject(IamStore);
  const api = inject(ProfilesApi);
  const router = inject(Router);
  const user = session.activeUser();
  const signIn = () => router.createUrlTree(['/sign-in']);
  if (!user) return signIn();
  if (user.experience !== 'FARMER') return true;
  const settings = () =>
    router.createUrlTree(['/settings'], { queryParams: { completeProfile: 'plot' } });
  return api.getFarmerProfile(user.id).pipe(
    map((profile) => {
      if (session.activeUser()?.id !== user.id) return signIn();
      return profile.userId === user.id && profile.missingPlotRegistrationFields.length === 0
        ? true
        : settings();
    }),
    catchError(() => of(session.activeUser()?.id === user.id ? settings() : signIn())),
  );
};
