import { describe, expect, it } from 'vitest';
import { muiModeFor } from '../src/app/mui-mode';

describe('muiModeFor', () => {
  it('follows an explicit dark theme regardless of the system', () => {
    expect(muiModeFor('dark', false)).toBe('dark');
  });

  it('follows the system in the auto theme', () => {
    expect(muiModeFor('auto', true)).toBe('dark');
    expect(muiModeFor('auto', false)).toBe('light');
  });

  it('is light for the light theme (no attribute) and ignores the system', () => {
    expect(muiModeFor(null, true)).toBe('light');
  });

  it('is light for a custom theme id the site does not know', () => {
    expect(muiModeFor('sepia', true)).toBe('light');
  });
});
