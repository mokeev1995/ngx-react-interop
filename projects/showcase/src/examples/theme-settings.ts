import { Injectable, computed, inject, signal } from '@angular/core';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { reactProvider, withReactProviders } from 'ngx-react-interop';

/** App-wide theme state, owned by Angular. */
@Injectable({ providedIn: 'root' })
export class ThemeSettings {
  readonly mode = signal<'light' | 'dark'>('light');
  readonly primary = signal('#1976d2');
  readonly theme = computed(() =>
    createTheme({ palette: { mode: this.mode(), primary: { main: this.primary() } } }),
  );
}

/**
 * Root React providers: one MUI theme for every bridge. The props factory runs in an injection
 * context and re-runs when the signals it reads change, so the theme switches without remounting.
 */
export const muiProviders = withReactProviders(
  reactProvider(ThemeProvider, () => ({ theme: inject(ThemeSettings).theme() })),
  reactProvider(CssBaseline),
);
