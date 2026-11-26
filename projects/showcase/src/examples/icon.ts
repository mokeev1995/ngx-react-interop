import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const PATHS = {
  save: 'M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zm-5 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm3-10H5V5h10v4z',
  send: 'M2.01 21 23 12 2.01 3 2 10l15 2-15 2z',
} as const;

/** A small Angular SVG icon component. */
@Component({
  selector: 'app-icon',
  template: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
    <path [attr.d]="path()" />
  </svg>`,
  host: { '[attr.data-icon]': 'name()', style: 'display: inline-flex' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Icon {
  readonly name = input.required<keyof typeof PATHS>();
  protected readonly path = computed(() => PATHS[this.name()]);
}
