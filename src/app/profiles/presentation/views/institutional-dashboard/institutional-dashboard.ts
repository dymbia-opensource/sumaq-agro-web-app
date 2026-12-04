import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ProfilesStore } from '../../../application/profiles.store';
import { IamStore } from '../../../../iam/application/iam.store';

/**
 * Dashboard of a cooperative director with its members and its technical team.
 */
@Component({
  selector: 'app-institutional-dashboard',
  imports: [RouterLink, MatButtonModule, MatCardModule, MatProgressBarModule, TranslatePipe],
  templateUrl: './institutional-dashboard.html',
  styleUrl: './institutional-dashboard.css',
})
export class InstitutionalDashboard {
  private readonly store = inject(ProfilesStore);
  /**
   * Cooperative of the signed-in director.
   */
  readonly cooperative = this.store.cooperative;
  /**
   * Number of active members of the cooperative.
   */
  readonly activeMembers = this.store.activeMemberCount;
  /**
   * Agronomists of the technical team.
   */
  readonly advisors = this.store.technicalAdvisors;
  /**
   * `true` while the cooperative is loading.
   */
  readonly loading = this.store.loading;
  /**
   * Error key of the last failed load, if any.
   */
  readonly error = this.store.error;

  /**
   * Creates an instance of InstitutionalDashboard and loads the cooperative of the director.
   */
  constructor() {
    const user = inject(IamStore).activeUser();
    if (user?.experience === 'COOPERATIVE_DIRECTOR') {
      this.store.loadInstitutionalDashboard(user.id);
    }
  }
}
