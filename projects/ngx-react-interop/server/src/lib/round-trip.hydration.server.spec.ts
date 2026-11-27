import { provideClientHydration } from '@angular/platform-browser';
import { destroyPlatform, type EnvironmentProviders } from '@angular/core';
import { takeOver } from '../../../test/round-trip';

function roundTripSpecs(providers: EnvironmentProviders[]): void {
  afterEach(() => {
    destroyPlatform();
    document.body.innerHTML = '';
  });

  it('has no hydration errors and exactly one copy of the content', async () => {
    const { messages, done } = await takeOver(providers);

    expect(messages.filter((m) => /NG0\d{3}/.test(m))).toEqual([]);
    const host = document.querySelector('test-button')!;
    expect(host.querySelectorAll('button').length).toBe(1);
    expect(host.querySelectorAll('i').length).toBe(1);
    expect(document.querySelectorAll('p').length).toBe(1);
    expect(document.body.innerHTML).not.toContain('nri-ssr-portal');
    done();
  });

  it('keeps updating from signals and forwards clicks to outputs', async () => {
    const { app, done } = await takeOver(providers);
    const button = document.querySelector('test-button button') as HTMLButtonElement;
    expect(button.textContent).toContain('count 0');

    button.click();
    await app.whenStable();
    await new Promise((resolve) => setTimeout(resolve));

    expect(document.querySelector('test-button button')?.textContent).toContain('count 1');
    done();
  });
}

describe('round trip with provideClientHydration()', () =>
  roundTripSpecs([provideClientHydration()]));
