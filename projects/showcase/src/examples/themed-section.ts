import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { ReactScope, reactProvider } from 'ngx-react-interop';
import { MuiButton } from '../bridges/mui/button';
import { MuiChip } from '../bridges/mui/chip';
import { t } from '../i18n/t';

/** A section with its own MUI theme on top of the app-wide one. */
@Component({
  selector: 'app-themed-section',
  imports: [ReactScope, MuiButton, MuiChip],
  template: `
    <p>
      <mui-button variant="contained">{{ t('themed.app') }}</mui-button>
    </p>
    <react-scope [providers]="providers()">
      <section [style.background]="mode() === 'dark' ? '#121212' : '#fff'" style="padding: 12px">
        <mui-button variant="contained">{{ t('themed.section') }}</mui-button>
        <mui-chip [label]="t('themed.chip')" color="primary" />
      </section>
    </react-scope>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemedSection {
  protected readonly t = t;
  readonly mode = input<'light' | 'dark'>('dark');
  readonly accent = input('#ff9800');

  protected readonly providers = computed(() => {
    const theme = createTheme({
      palette: { mode: this.mode(), primary: { main: this.accent() } },
    });
    return [reactProvider(ThemeProvider, { theme })];
  });
}
