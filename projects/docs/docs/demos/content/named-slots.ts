// snippet-from-file="../../../../showcase/src/examples/send-button.ts" "send-button.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { SendButton } from '@showcase/examples/send-button';

/** `<ng-template reactSlot="startIcon">` passes Angular components as `ReactNode` props. */
@Component({
  selector: 'demo-named-slots',
  imports: [SendButton],
  template: `
    <app-send-button label="Send" [startIcon]="startIcon()" [endIcon]="endIcon()" />
    <label
      ><input
        type="checkbox"
        #startIconBox
        [checked]="startIcon()"
        (change)="startIcon.set(startIconBox.checked)"
      />
      startIcon</label
    ><label
      ><input
        type="checkbox"
        #endIconBox
        [checked]="endIcon()"
        (change)="endIcon.set(endIconBox.checked)"
      />
      endIcon</label
    >
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NamedSlotsDemo {
  protected readonly startIcon = signal(true);
  protected readonly endIcon = signal(false);
}
