import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Component, computed, DestroyRef, effect, inject, signal, untracked } from '@angular/core';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { ProfileCompletionDialog } from '../../components/profile-completion-dialog/profile-completion-dialog';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { IamStore } from '../../../../iam/application/iam.store';
import { ProfilesStore } from '../../../application/profiles.store';
import { UpdateFarmerAccountCommand } from '../../../domain/model/commands/update-farmer-account.command';

/** Account settings of the farmer (with its help manuals) and of the agronomist. */
@Component({
  selector: 'app-farmer-settings',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressBarModule,
    MatSnackBarModule,
    MatExpansionModule,
    MatSelectModule,
    RouterLink,
    TranslatePipe,
  ],
  templateUrl: './farmer-settings.html',
  styleUrl: './farmer-settings.css',
})
export class FarmerSettings {
  private readonly store = inject(ProfilesStore);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly destroyRef = inject(DestroyRef);
  readonly completingPlotProfile =
    inject(ActivatedRoute).snapshot.queryParamMap.get('completeProfile') === 'plot';
  private completionPrompted = false;
  readonly session = inject(IamStore);
  readonly translate = inject(TranslateService);
  readonly tab = signal<'account' | 'help'>('account');
  /** Role of the visitor: the agronomist also keeps its contact data here. */
  readonly experience = computed(() => this.session.activeUser()?.experience ?? 'FARMER');
  readonly isFarmer = computed(() => this.experience() === 'FARMER');
  readonly search = signal('');
  readonly editing = signal(false);
  readonly guideIds = [
    'plots',
    'campaigns',
    'expenses',
    'health',
    'certificates',
    'offline',
  ] as const;
  readonly faqs = ['connection', 'contact', 'alerts'] as const;
  readonly destinations: Record<string, string> = {
    plots: '/plots',
    campaigns: '/campaigns',
    expenses: '/finances',
    health: '/monitoring',
    certificates: '/certificates',
    offline: '/finances',
  };
  readonly icons: Record<string, string> = {
    plots: 'map',
    campaigns: 'grass',
    expenses: 'payments',
    health: 'monitor_heart',
    certificates: 'verified',
    offline: 'sync',
  };
  readonly filteredGuides = computed(() => {
    this.translate.currentLang();
    const normalize = (value: string) =>
      value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
    const query = normalize(this.search().trim());
    return this.guideIds.filter((id) =>
      normalize(
        this.translate.instant('profiles.settings.guides.' + id + '.title') +
          ' ' +
          this.translate.instant('profiles.settings.guides.' + id + '.summary') +
          ' ' +
          String(this.translate.instant('profiles.settings.guides.' + id + '.steps')),
      ).includes(query),
    );
  });

  readonly profile = this.store.profile;
  readonly loading = this.store.loading;
  readonly saving = this.store.saving;
  readonly error = this.store.error;

  readonly contactForm = new FormGroup({
    firstName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)],
    }),
    lastName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)],
    }),
    phoneNumber: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(15)],
    }),
    sector: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(100)],
    }),
    // Required before registering a plot, while existing incomplete profiles can still be edited.
    dni: new FormControl('', {
      nonNullable: true,
      validators: [Validators.pattern(/^(\d{8})?$/)],
    }),
  });

  constructor() {
    if (this.isFarmer()) {
      this.contactForm.controls.phoneNumber.addValidators(
        Validators.pattern(/^(?:\+?51[\s()-]*)?9(?:[\s()-]*\d){8}$/),
      );
    }
    if (this.completingPlotProfile && this.isFarmer()) {
      this.contactForm.controls.dni.addValidators(Validators.required);
      this.contactForm.controls.phoneNumber.addValidators(Validators.required);
      this.contactForm.controls.sector.addValidators([
        Validators.required,
        Validators.pattern(/\S/),
      ]);
    }
    effect(() => this.promptToCompleteProfile());
    const userId = this.session.activeUser()?.id;
    if (userId !== undefined) {
      this.store.loadFarmerProfile(userId);
    }
    effect(() => {
      if (this.store.contactSaved()) {
        this.editing.set(false);
        this.contactForm.markAsPristine();
        if (
          this.completingPlotProfile &&
          this.profile()?.missingPlotRegistrationFields.length === 0
        ) {
          untracked(() => void this.router.navigate(['/plots/new']));
        }
        untracked(() =>
          this.snackBar.open(this.translate.instant('profiles.settings.saved'), undefined, {
            duration: 3000,
          }),
        );
      }
    });
    effect(() => {
      const profile = this.profile();
      if (profile) {
        this.contactForm.setValue(
          {
            firstName: profile.firstName,
            lastName: profile.lastName,
            phoneNumber: profile.phoneNumber,
            dni: profile.dni,
            sector: profile.sector,
          },
          { emitEvent: false },
        );
      }
    });
  }

  private promptToCompleteProfile(): void {
    const profile = this.profile();
    if (!this.completingPlotProfile || !this.isFarmer() || !profile || this.completionPrompted)
      return;
    if (profile.missingPlotRegistrationFields.length === 0) return;
    this.completionPrompted = true;
    untracked(() => {
      const dialogRef = this.dialog.open(ProfileCompletionDialog, {
        data: { fields: profile.missingPlotRegistrationFields },
        width: '440px',
        maxWidth: 'calc(100vw - 32px)',
      });
      dialogRef
        .afterClosed()
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe((complete: boolean | undefined) => {
          if (complete) this.startEditing();
          else void this.router.navigate(['/plots']);
        });
      this.destroyRef.onDestroy(() => dialogRef.close());
    });
  }

  startEditing(): void {
    if (!this.profile() || this.loading() || this.saving()) return;
    this.store.clearContactFeedback();
    this.editing.set(true);
  }

  cancelEditing(): void {
    if (this.saving()) return;
    const profile = this.profile();
    if (profile)
      this.contactForm.reset({
        firstName: profile.firstName,
        lastName: profile.lastName,
        phoneNumber: profile.phoneNumber,
        dni: profile.dni,
        sector: profile.sector,
      });
    this.editing.set(false);
  }

  saveContact(): void {
    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      return;
    }
    if (!this.editing() || this.saving() || this.loading() || !this.profile()) return;
    this.store.saveAccount(new UpdateFarmerAccountCommand(this.contactForm.getRawValue()));
  }
}
