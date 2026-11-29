// snippet-from-file="../../../../showcase/src/examples/user-directory.ts" "user-directory.ts"
// snippet-from-file="../../../../showcase/src/examples/user-list.tsx" "user-list.tsx"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { UserDirectory } from '@showcase/examples/user-directory';

/** `useResource`: loading skeleton, data, errors and reload of an Angular `resource()`. */
@Component({
  selector: 'demo-resources',
  imports: [UserDirectory],
  template: `
    <app-user-directory [delay]="300" [fail]="fail()" />
    <label
      ><input type="checkbox" #failBox [checked]="fail()" (change)="fail.set(failBox.checked)" />
      fail</label
    >
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResourcesDemo {
  protected readonly fail = signal(false);
}
