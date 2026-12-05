import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  signal,
  untracked,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import {
  Breadcrumb,
  PageHeader,
} from '../../../../shared/presentation/components/page-header/page-header';
import { CropStore } from '../../../application/crop.store';

/**
 * Shows a pest report of a producer with its inspections and prescriptions.
 */
@Component({
  selector: 'app-farmer-case',
  imports: [
    PageHeader,
    DatePipe,
    RouterLink,
    TranslatePipe,
    MatButtonModule,
    MatCardModule,
    MatProgressBarModule,
  ],
  templateUrl: './farmer-case.html',
  styleUrl: './farmer-case.css',
})
export class FarmerCase {
  private readonly translate = inject(TranslateService);
  /**
   * Locale used to format dates.
   */
  readonly locale = computed(() => (this.translate.currentLang() === 'es' ? 'es' : 'en'));
  /**
   * Identifier of the pest report, read from the route.
   */
  readonly id = input.required({ transform: numberAttribute });
  readonly store = inject(CropStore);
  /**
   * `true` once the data of the report was loaded.
   */
  readonly loaded = signal(false);
  /**
   * Prescription whose application is being confirmed, if any.
   */
  readonly confirming = signal<number | null>(null);

  /**
   * Path from the menu to this page.
   */
  protected readonly breadcrumbs: Breadcrumb[] = [
    { label: 'option.diagnosis-inbox', link: '/pest-reports' },
    { label: 'crop.case.title' },
  ];
  /**
   * Pest report shown on the page.
   */
  readonly report = computed(() => this.store.pestReports().find((item) => item.id === this.id()));
  /**
   * Inspections of the pest report.
   */
  readonly inspections = computed(() =>
    this.store.inspections().filter((item) => item.reportId === this.id()),
  );
  /**
   * Prescriptions of the pest report.
   */
  readonly prescriptions = computed(() =>
    this.store.prescriptions().filter((item) => item.reportId === this.id()),
  );

  /**
   * Creates an instance of FarmerCase and loads the data of the report once the plots of the user are ready.
   */
  constructor() {
    effect(() => {
      const ready = this.store.scopeReady();
      const id = this.id();
      untracked(() => {
        this.loaded.set(false);
        this.confirming.set(null);
        if (ready && Number.isSafeInteger(id) && id > 0) this.reload();
        else if (ready) this.loaded.set(true);
      });
    });
  }

  /**
   * Loads the data of the report again.
   */
  reload(): void {
    this.loaded.set(false);
    if (this.store.scopeError()) {
      this.store.retryScope();
      return;
    }
    this.store.loadClinicalData(() => this.loaded.set(true));
  }

  /**
   * Registers that the producer applied a prescription.
   * @param id - Prescription identifier.
   */
  apply(id: number): void {
    if (this.confirming() !== id || this.store.saving()) return;
    this.store.applyPrescription(id, () => this.confirming.set(null));
  }
}
