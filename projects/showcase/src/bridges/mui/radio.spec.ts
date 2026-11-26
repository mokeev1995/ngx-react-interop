import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { flush } from '../../testing/flush';
import { MuiRadio, MuiRadioGroup } from './radio';

@Component({
  imports: [MuiRadioGroup, MuiRadio],
  template: `<mui-radio-group [(value)]="size" aria-label="Size">
    <mui-radio value="s" label="Small" />
    <mui-radio value="l" label="Large" />
  </mui-radio-group>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly size = signal('s');
}

describe('MuiRadioGroup / MuiRadio', () => {
  it('checks radios from the group value and updates it on change', async () => {
    const fixture = TestBed.createComponent(Host);
    await flush();
    const el = fixture.nativeElement as HTMLElement;
    const radios = el.querySelectorAll<HTMLInputElement>('input[type=radio]');
    expect([...radios].map((r) => r.checked)).toEqual([true, false]);
    expect(radios[0]?.name).toBe(radios[1]?.name);

    radios[1]?.click();
    await flush();

    expect(fixture.componentInstance.size()).toBe('l');
    expect([...radios].map((r) => r.checked)).toEqual([false, true]);
  });
});
