import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  TransferState,
  input,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectReactComponent } from '../bridge/inject-react-component';
import { SERVER_RENDERED_KEY } from './tokens';

function Label({ text, children }: { text?: string; children?: React.ReactNode }) {
  return (
    <button>
      {text}
      {children}
    </button>
  );
}

@Component({
  selector: 'test-label',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelBridge {
  readonly text = input<string>();
  readonly react = injectReactComponent(Label);
}

@Component({
  imports: [LabelBridge],
  template: '<test-label text="a" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Single {}

@Component({
  imports: [LabelBridge],
  template: '<test-label text="marked" data-nri-ssr />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Marked {}

@Component({
  imports: [LabelBridge],
  template: `<test-label text="a" /><test-label text="b" />
    <test-label text="parent"><test-label text="child" /></test-label>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Many {}

const takeOver = () => TestBed.inject(TransferState).set(SERVER_RENDERED_KEY, true);
const buttons = (el: HTMLElement) => [...el.querySelectorAll('button')].map((b) => b.textContent);

describe('client takeover of server-rendered markup', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    // These tests deliberately commit outside act().
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => {
    errorSpy.mockRestore();
    TestBed.resetTestingModule();
  });

  it('commits React markup within one microtask when the server rendered it', async () => {
    takeOver();
    const fixture = TestBed.createComponent(Single);
    fixture.detectChanges();
    await Promise.resolve();

    expect(buttons(fixture.nativeElement)).toEqual(['a']);
  });

  it('keeps the asynchronous commit without server-rendered state (CSR unchanged)', async () => {
    const fixture = TestBed.createComponent(Single);
    fixture.detectChanges();
    await Promise.resolve();

    expect(buttons(fixture.nativeElement)).toEqual([]);
  });

  it('commits synchronously for a host marked data-nri-ssr after the takeover window', async () => {
    const fixture = TestBed.createComponent(Marked);
    await TestBed.inject(ApplicationRef).whenStable();
    fixture.detectChanges();
    await Promise.resolve();

    expect(buttons(fixture.nativeElement)).toEqual(['marked']);
  });

  it('commits many and nested bridges in one batch', async () => {
    takeOver();
    const fixture = TestBed.createComponent(Many);
    fixture.detectChanges();
    await Promise.resolve();

    expect(buttons(fixture.nativeElement).sort()).toEqual(
      ['a', 'b', 'child', 'parentchild'].sort(),
    );
    const parent = [...(fixture.nativeElement as HTMLElement).querySelectorAll('test-label')][2]!;
    expect(parent.querySelector('button test-label button')).not.toBeNull();
  });
});
