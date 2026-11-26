import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { flush } from '../../testing/flush';
import { MuiSlider } from './slider';

@Component({
  imports: [MuiSlider],
  template: '<mui-slider [(value)]="volume" [max]="10" aria-label="Volume" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly volume = signal(3);
}

describe('MuiSlider', () => {
  it('binds the value both ways', async () => {
    const fixture = TestBed.createComponent(Host);
    await flush();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input');
    if (!input) throw new Error('no slider input');
    expect(input.getAttribute('aria-valuenow')).toBe('3');
    expect(input.getAttribute('aria-label')).toBe('Volume');

    fixture.componentInstance.volume.set(5);
    await flush();
    expect(input.getAttribute('aria-valuenow')).toBe('5');

    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await flush();
    expect(fixture.componentInstance.volume()).toBe(6);
  });
});
