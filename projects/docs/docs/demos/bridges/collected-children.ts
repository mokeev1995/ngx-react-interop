// snippet-from-file="../../../../showcase/src/bridges/mui/tabs.ts" "mui-tabs.ts"
// snippet-from-file="../../../../showcase/src/examples/mail-tabs.ts" "mail-tabs.ts"
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { MailTabs } from '@showcase/examples/mail-tabs';

/** `mui-tab`s compute props with `injectReactProps()`; `mui-tabs` collects them with `contentChildren()`. */
@Component({
  selector: 'demo-collected-children',
  imports: [MailTabs],
  template: `
    <app-mail-tabs [showArchive]="showArchive()" />
    <label
      ><input
        type="checkbox"
        #showArchiveBox
        [checked]="showArchive()"
        (change)="showArchive.set(showArchiveBox.checked)"
      />
      showArchive</label
    >
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollectedChildrenDemo {
  protected readonly showArchive = signal(false);
}
