import { Component, computed, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { MessageCard } from '../../../../shared/presentation/components/message-card/message-card';
import {
  Breadcrumb,
  PageHeader,
} from '../../../../shared/presentation/components/page-header/page-header';
import { FarmingStore } from '../../../application/farming.store';
import { RecordSowingDateCommand } from '../../../domain/model/commands/record-sowing-date.command';
import { SelectCropTypeCommand } from '../../../domain/model/commands/select-crop-type.command';
import { SpecifySeedVarietyCommand } from '../../../domain/model/commands/specify-seed-variety.command';
import { StartCropCampaignCommand } from '../../../domain/model/commands/start-crop-campaign.command';
import { CropType } from '../../../domain/model/entities/crop-campaign.entity';
import { CampaignForm, CampaignFormData } from '../../components/campaign-form/campaign-form';

const CAMPAIGNS_ROUTE = '/campaigns';

/**
 * Starts a new campaign on the selected plot once the previous one is closed
 * (`StartCropCampaign`, `SelectCropType`, `SpecifySeedVariety`, `RecordSowingDate`).
 */
@Component({
  selector: 'app-campaign-start',
  imports: [
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatProgressBarModule,
    MatFormFieldModule,
    MatSelectModule,
    TranslatePipe,
    PageHeader,
    MessageCard,
    CampaignForm,
  ],
  templateUrl: './campaign-start.html',
  styleUrl: './campaign-start.css',
})
export class CampaignStart {
  private readonly router = inject(Router);
  private readonly store = inject(FarmingStore);

  // Store state
  readonly loading = this.store.loading;
  readonly error = this.store.error;
  readonly plots = this.store.plots;
  readonly plotsReady = this.store.ownedPlotsReady;
  protected readonly plotId = signal<number | null>(
    Number(inject(ActivatedRoute).snapshot.queryParamMap.get('plotId')) || null,
  );
  protected readonly plot = computed(() => this.plots().find((plot) => plot.id === this.plotId()));
  private readonly previousCampaign = computed(() => {
    const plot = this.plot();
    return plot ? this.store.getCurrentCampaignOf(Number(plot.id))() : undefined;
  });
  protected readonly hasCampaignInProgress = computed(
    () => this.previousCampaign()?.isActive() ?? false,
  );

  // UI state
  protected readonly breadcrumbs: Breadcrumb[] = [
    { label: 'farming.campaigns.title', link: CAMPAIGNS_ROUTE },
    { label: 'farming.campaigns.new' },
  ];

  /** The new campaign suggests the crop of the previous one. */
  readonly previousCropType = computed(
    () => this.previousCampaign()?.cropType ?? CropType.ANDEAN_POTATO,
  );

  // Actions
  /** Turns the form data into domain commands and sends them to the store. */
  onStart(data: CampaignFormData) {
    const plot = this.plot();
    if (!plot || !this.plotsReady() || this.hasCampaignInProgress() || !data.sowingDate) return;
    const plotId = Number(plot.id);
    this.store.startCampaign(
      {
        start: new StartCropCampaignCommand({ plotId, season: data.season }),
        cropType: new SelectCropTypeCommand({ campaignId: 0, cropType: data.cropType }),
        seedVariety: new SpecifySeedVarietyCommand({
          campaignId: 0,
          varietyName: data.seedVariety,
          custom: data.customVariety,
        }),
        sowingDate: new RecordSowingDateCommand({ campaignId: 0, sowingDate: data.sowingDate }),
      },
      () => {
        this.store.selectPlot(plotId);
        this.onCancel();
      },
    );
  }

  onCancel() {
    this.router.navigate([CAMPAIGNS_ROUTE]).then();
  }
}
