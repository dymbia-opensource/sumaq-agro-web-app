import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { EMPTY, finalize, switchMap } from 'rxjs';
import { IamStore } from '../../../../iam/application/iam.store';
import {
  Breadcrumb,
  PageHeader,
} from '../../../../shared/presentation/components/page-header/page-header';
import { ProfilesStore } from '../../../application/profiles.store';

/**
 * Registers the cooperative of a director who has none yet (US-17).
 */
@Component({
  selector: 'app-cooperative-registration',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    RouterLink,
    TranslatePipe,
    PageHeader,
  ],
  templateUrl: './cooperative-registration.html',
  styleUrl: './cooperative-registration.css',
})
export class CooperativeRegistration {
  /**
   * Path from the menu to this page.
   */
  protected readonly breadcrumbs: Breadcrumb[] = [
    { label: 'option.cooperative-dashboard', link: '/cooperative/dashboard' },
    { label: 'profiles.cooperative.registration.title' },
  ];

  private readonly store = inject(ProfilesStore);
  private readonly session = inject(IamStore);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * `true` while the cooperative is being registered.
   */
  protected readonly saving = signal(false);
  /**
   * Error key of the last failed registration, if any.
   */
  protected readonly error = signal('');
  /**
   * Form-group for the cooperative registration form.
   */
  protected readonly form = inject(FormBuilder).nonNullable.group({
    legalName: ['', [Validators.required, Validators.pattern(/\S/)]],
    ruc: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
    region: ['', [Validators.required, Validators.pattern(/\S/)]],
  });

  /**
   * Registers the cooperative when the form is valid and the director has none yet.
   */
  protected submit(): void {
    const director = this.session.activeUser();
    if (this.saving() || director?.experience !== 'COOPERATIVE_DIRECTOR') return;

    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const { legalName, ruc, region } = this.form.getRawValue();
    this.error.set('');
    this.saving.set(true);
    this.store
      .cooperativeByDirector(director.id)
      .pipe(
        switchMap((existing) => {
          if (this.session.activeUser()?.id !== director.id) return EMPTY;
          if (existing) {
            this.error.set('profiles.cooperative.registration.existing');
            return EMPTY;
          }
          return this.store.registerCooperative(director.id, legalName.trim(), ruc, region.trim());
        }),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: () => {
          if (this.session.activeUser()?.id === director.id) {
            void this.router.navigate(['/cooperative/dashboard']);
          }
        },
        error: () => this.error.set('profiles.cooperative.registration.error'),
      });
  }
}
