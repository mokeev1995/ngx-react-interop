import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { flush } from '../../testing/flush';
import { MuiChip } from './chip';

@Component({
  imports: [MuiChip],
  template:
    '<mui-chip label="Angular" [deletable]="deletable()" (deleted)="deletes = deletes + 1" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly deletable = signal(false);
  deletes = 0;
}

describe('MuiChip', () => {
  it('shows the delete icon only while deletable and emits deleted', async () => {
    const fixture = TestBed.createComponent(Host);
    await flush();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('.MuiChip-label')?.textContent).toBe('Angular');
    expect(el.querySelector('.MuiChip-deleteIcon')).toBeNull();

    fixture.componentInstance.deletable.set(true);
    await flush();
    el.querySelector<SVGElement>('.MuiChip-deleteIcon')?.dispatchEvent(
      new MouseEvent('click', { bubbles: true }),
    );

    expect(fixture.componentInstance.deletes).toBe(1);
  });
});
