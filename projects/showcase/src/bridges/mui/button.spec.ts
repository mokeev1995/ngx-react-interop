import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { flush } from '../../testing/flush';
import { MuiBusy } from './busy';
import { MuiButton } from './button';

@Component({
  imports: [MuiButton, MuiBusy],
  template: `<mui-button
    [label]="label()"
    variant="contained"
    [muiBusy]="busy()"
    (clicked)="clicks = clicks + 1"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly label = signal('Save');
  readonly busy = signal(false);
  clicks = 0;
}

describe('MuiButton', () => {
  async function render() {
    const fixture = TestBed.createComponent(Host);
    await flush();
    const button = (fixture.nativeElement as HTMLElement).querySelector('button');
    if (!button) throw new Error('no MUI button');
    return { host: fixture.componentInstance, button };
  }

  it('renders the label and variant', async () => {
    const { button } = await render();
    expect(button.textContent).toContain('Save');
    expect(button.className).toContain('MuiButton-contained');
  });

  it('updates the label in place and emits clicks', async () => {
    const { host, button } = await render();
    host.label.set('Saved');
    await flush();
    button.click();

    expect(button.isConnected).toBe(true);
    expect(button.textContent).toContain('Saved');
    expect(host.clicks).toBe(1);
  });

  it('gets the loading prop from the muiBusy directive', async () => {
    const { host, button } = await render();
    host.busy.set(true);
    await flush();

    expect(button.disabled).toBe(true);
    expect(button.className).toContain('MuiButton-loading');
  });
});
