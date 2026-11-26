import { ChangeDetectionStrategy, Component, effect, inject, input } from '@angular/core';
import { ThemeSettings } from './theme-settings';

/** Drives the app-wide {@link ThemeSettings} from inputs (here: Storybook Controls). */
@Component({
  selector: 'app-theme-controls',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeControls {
  readonly mode = input<'light' | 'dark'>('light');
  readonly primary = input('#1976d2');

  constructor() {
    const settings = inject(ThemeSettings);
    effect(() => {
      settings.mode.set(this.mode());
      settings.primary.set(this.primary());
    });
  }
}
