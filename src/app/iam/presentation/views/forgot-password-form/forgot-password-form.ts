import { BaseForm } from '../../../../shared/presentation/components/base-form/base-form';
import { Component, DestroyRef, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { RequestPasswordResetCommand } from '../../../domain/model/commands/request-password-reset.command';
import { AuthLayout } from '../../components/auth-layout/auth-layout';
import { IamStore } from '../../../application/iam.store';

/**
 * Asks for an email to send a password recovery link.
 */
@Component({
  selector: 'app-forgot-password-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    RouterLink,
    TranslatePipe,
    AuthLayout,
  ],
  providers: [],
  templateUrl: './forgot-password-form.html',
  styleUrl: './forgot-password-form.css',
})
export class ForgotPasswordForm extends BaseForm {
  protected readonly store = inject(IamStore);
  /**
   * Form-group for the forgot-password form.
   */
  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  /**
   * Creates an instance of ForgotPasswordForm and clears the previous feedback.
   */
  constructor() {
    super();
    this.store.clearPasswordRecovery();

    inject(DestroyRef).onDestroy(() => {
      this.store.clearPasswordRecovery();
    });
  }

  /**
   * Requests the recovery email when the form is valid.
   */
  protected submit(): void {
    if (this.store.passwordRecoveryLoading() || this.store.passwordRecoveryCompleted()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.store.requestPasswordReset(new RequestPasswordResetCommand(this.form.getRawValue()));
  }
}
