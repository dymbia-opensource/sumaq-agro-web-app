import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';

/** Explains the saved profile fields required before a producer can register a plot. */
@Component({
  selector: 'app-profile-completion-dialog',
  imports: [MatButtonModule, MatDialogModule, TranslatePipe],
  templateUrl: './profile-completion-dialog.html',
  styleUrl: './profile-completion-dialog.css',
})
export class ProfileCompletionDialog {
  readonly data = inject<{ fields: readonly string[] }>(MAT_DIALOG_DATA);
}
