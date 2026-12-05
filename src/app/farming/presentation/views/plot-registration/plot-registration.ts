import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import {
  Breadcrumb,
  PageHeader,
} from '../../../../shared/presentation/components/page-header/page-header';
import { MessageCard } from '../../../../shared/presentation/components/message-card/message-card';
import { FarmingStore } from '../../../application/farming.store';
import { RegisterFieldPlotCommand } from '../../../domain/model/commands/register-field-plot.command';
import {
  PlotRegistrationData,
  PlotRegistrationForm,
} from '../../components/plot-registration-form/plot-registration-form';
import { RegistrationSteps } from '../../components/registration-steps/registration-steps';

/** Step 1 of 2: registers the plot, then opens the map (US-28). */
@Component({
  selector: 'app-plot-registration',
  imports: [
    MatButtonModule,
    MatProgressBarModule,
    TranslatePipe,
    PageHeader,
    MessageCard,
    RegistrationSteps,
    PlotRegistrationForm,
  ],
  templateUrl: './plot-registration.html',
  styleUrl: './plot-registration.css',
})
export class PlotRegistration {
  private router = inject(Router);
  private farmingStore = inject(FarmingStore);

  // Store state
  readonly loading = this.farmingStore.loading;
  readonly error = this.farmingStore.error;
  readonly canRegisterPlot = this.farmingStore.canRegisterPlot;
  readonly plotQuotaReady = this.farmingStore.plotQuotaReady;
  readonly plotQuotaReached = this.farmingStore.plotQuotaReached;
  readonly plotQuota = this.farmingStore.plotQuota;

  // UI state
  /** Slot the new plot will use, e.g. 3 when 2 plots exist. */
  readonly slotNumber = computed(() => this.farmingStore.plotCount() + 1);

  protected readonly breadcrumbs: Breadcrumb[] = [
    { label: 'farming.plots.manage', link: '/plots' },
    { label: 'farming.steps.plot-data' },
  ];

  // Actions
  /** Turns the form data into domain commands and sends them to the store. */
  onRegister(data: PlotRegistrationData) {
    const ownerUserId = this.farmingStore.currentUserId();
    if (ownerUserId === null) return;

    const command = new RegisterFieldPlotCommand({
      ownerUserId,
      name: data.name,
      region: data.region,
      declaredAreaHectares: data.declaredAreaHectares,
    });

    this.farmingStore.registerPlot(command, (plot) => {
      void this.router.navigate(['/plots', plot.id, 'boundary']);
    });
  }

  onCancel() {
    this.router.navigate(['/plots']).then();
  }
}
