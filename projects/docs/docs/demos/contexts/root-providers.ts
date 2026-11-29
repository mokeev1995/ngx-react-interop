// snippet-from-file="../../../../showcase/src/examples/theme-settings.ts" "theme-settings.ts"
// snippet-from-file="../../../../showcase/src/examples/theme-controls.ts" "theme-controls.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MuiButton } from '@showcase/bridges/mui/button';
import { MuiChip } from '@showcase/bridges/mui/chip';
import { ThemeControls } from '@showcase/examples/theme-controls';
import { t } from '@showcase/i18n/t';

/** One `ThemeProvider` for every bridge, declared once in the app config. */
@Component({
  selector: 'demo-root-providers',
  imports: [MuiButton, MuiChip, ThemeControls],
  template: `
    <app-theme-controls [mode]="mode()" [primary]="primary()">
      <mui-button [label]="t('theme.button')" variant="contained" />
      <mui-chip [label]="t('theme.chip')" color="primary" />
    </app-theme-controls>
    <label
      ><input
        type="checkbox"
        #darkBox
        [checked]="mode() === 'dark'"
        (change)="mode.set(darkBox.checked ? 'dark' : 'light')"
      />
      dark</label
    >
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RootProvidersDemo {
  protected readonly t = t;
  protected readonly mode = signal<'light' | 'dark'>('light');
  protected readonly primary = signal('#1976d2');
}
