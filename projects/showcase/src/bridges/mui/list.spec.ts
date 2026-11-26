import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { flush } from '../../testing/flush';
import { MuiList, MuiListItem } from './list';

@Component({
  imports: [MuiList, MuiListItem],
  template: `<mui-list [dense]="dense()">
    <mui-list-item primary="Inbox" [selected]="true" (clicked)="clicks = clicks + 1" />
    <mui-list-item primary="Drafts" />
  </mui-list>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly dense = signal(true);
  clicks = 0;
}

describe('MuiList / MuiListItem', () => {
  it('renders items inside the list, with the list density from React context', async () => {
    const fixture = TestBed.createComponent(Host);
    await flush();
    const el = fixture.nativeElement as HTMLElement;
    const items = el.querySelectorAll('ul .MuiListItemButton-root');
    expect([...items].map((i) => i.textContent)).toEqual(['Inbox', 'Drafts']);
    expect(items[0]?.className).toContain('MuiListItemButton-dense');
    expect(items[0]?.className).toContain('Mui-selected');

    fixture.componentInstance.dense.set(false);
    await flush();
    expect(items[0]?.className).not.toContain('MuiListItemButton-dense');

    (items[0] as HTMLElement).click();
    expect(fixture.componentInstance.clicks).toBe(1);
  });
});
