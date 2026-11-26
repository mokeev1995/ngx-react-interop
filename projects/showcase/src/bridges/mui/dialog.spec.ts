import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { flush } from '../../testing/flush';
import { MuiButton } from './button';
import { MuiDialog, MuiDialogActions, MuiDialogContent, MuiDialogTitle } from './dialog';

@Component({
  imports: [MuiDialog, MuiDialogTitle, MuiDialogContent, MuiDialogActions, MuiButton],
  template: `<mui-dialog [open]="open()" (closed)="open.set(false)">
    <mui-dialog-title>Delete {{ name() }}?</mui-dialog-title>
    <mui-dialog-content>This cannot be undone.</mui-dialog-content>
    <mui-dialog-actions
      ><mui-button (clicked)="open.set(false)">Cancel</mui-button></mui-dialog-actions
    >
  </mui-dialog>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly open = signal(false);
  readonly name = signal('report');
}

describe('MuiDialog', () => {
  it('renders Angular content and nested bridges in the dialog portal', async () => {
    const fixture = TestBed.createComponent(Host);
    await flush();
    expect(document.querySelector('[role=dialog]')).toBeNull();

    fixture.componentInstance.open.set(true);
    await flush();
    const dialog = document.querySelector('[role=dialog]') as HTMLElement;
    expect(dialog.querySelector('h2')?.textContent).toBe('Delete report?');
    expect(fixture.nativeElement.contains(dialog)).toBe(false);

    fixture.componentInstance.name.set('draft');
    await flush();
    expect(dialog.querySelector('h2')?.textContent).toBe('Delete draft?');

    dialog.querySelector('button')?.click();
    await flush();
    expect(fixture.componentInstance.open()).toBe(false);
  });
});
