import { Component, inject, input, output } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';

/** Data typed by the producer in the plot registration form. */
export interface PlotRegistrationData {
  name: string;
  region: string;
  declaredAreaHectares: number;
}

/** Form with the data of the land; it validates and emits, the view saves. */
@Component({
  selector: 'app-plot-registration-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    TranslatePipe,
  ],
  templateUrl: './plot-registration-form.html',
  styleUrl: './plot-registration-form.css',
})
export class PlotRegistrationForm {
  private fb = inject(FormBuilder);

  /** `true` while the plot is being saved. */
  readonly saving = input(false);

  /** The form is valid and the producer wants to continue. */
  readonly submitted = output<PlotRegistrationData>();

  /** The producer leaves without saving. */
  readonly cancelled = output<void>();

  /**
   * Form group for the plot registration form.
   */
  form = this.fb.group({
    name: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(60)],
    }),
    region: new FormControl<string>('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(60)],
    }),
    declaredArea: new FormControl<number | null>(null, [Validators.min(0.01)]),
  });

  /** Sends the data when the form is valid; otherwise shows the errors. */
  onSubmit() {
    if (this.saving()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    this.submitted.emit({
      name: value.name,
      region: value.region,
      declaredAreaHectares: value.declaredArea ?? 0,
    });
  }
}
