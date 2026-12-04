import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LayoutStore } from '../../../../shared/presentation/components/layout/layout.store';
import { settingsRouteFor } from '../../../../shared/infrastructure/navigation-config';
import { IamStore } from '../../../application/iam.store';

/**
 * Renders IAM authentication actions for sign-in, sign-up, and sign-out.
 */
@Component({
  selector: 'app-authentication-section',
  imports: [
    RouterLink,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    TranslatePipe,
  ],
  templateUrl: './authentication-section.html',
  styleUrl: './authentication-section.css',
})
export class AuthenticationSection {
  private readonly router = inject(Router);
  private readonly layout = inject(LayoutStore);
  protected readonly store = inject(IamStore);

  /** Display name of the signed-in user. */
  protected readonly userName = computed(() => this.store.activeUser()?.displayName ?? '');

  /** Account page of the signed-in role; a director manages the cooperative one. */
  protected readonly settingsRoute = computed(() => {
    const experience = this.store.activeUser()?.experience;
    return experience ? settingsRouteFor(experience) : '/settings';
  });

  /**
   * Navigates to the sign-in page.
   */
  performSignIn = () => this.router.navigate(['/iam/sign-in']).then();

  /**
   * Navigates to the sign-up page.
   */
  performSignUp = () => this.router.navigate(['/iam/sign-up']).then();

  /**
   * Signs out the current user.
   */
  performSignOut = () => {
    this.layout.closeSidebarOnHandset();
    this.store.signOut();
  };
}
