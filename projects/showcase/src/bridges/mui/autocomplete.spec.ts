import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { flush } from '../../testing/flush';
import { MuiAutocomplete, type AutocompleteOption } from './autocomplete';

@Component({
  imports: [MuiAutocomplete],
  template: `<mui-autocomplete label="Country" [options]="options" [(value)]="value">
    <ng-template #option let-option
      ><b>{{ option.flag }}</b> {{ option.label }}</ng-template
    >
  </mui-autocomplete>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly options = [
    { label: 'Norway', flag: 'NO' },
    { label: 'Japan', flag: 'JP' },
  ];
  readonly value = signal<AutocompleteOption | null>(null);
}

describe('MuiAutocomplete', () => {
  it('renders options with the Angular template and sets the value', async () => {
    const fixture = TestBed.createComponent(Host);
    await flush();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input') as HTMLInputElement;

    input.focus();
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await flush();
    const options = [...document.querySelectorAll('[role=option]')];
    expect(options.map((o) => o.textContent?.trim())).toEqual(['NO Norway', 'JP Japan']);
    expect(options[0]?.querySelector('b')?.textContent).toBe('NO');

    (options[1] as HTMLElement).click();
    await flush();
    expect(fixture.componentInstance.value()?.label).toBe('Japan');
  });
});
