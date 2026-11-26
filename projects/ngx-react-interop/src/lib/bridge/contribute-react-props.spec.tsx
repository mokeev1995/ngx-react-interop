import { ChangeDetectionStrategy, Component, Directive, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { flush } from '../../../test/act';
import { contributeReactProps } from './contribute-react-props';
import { injectReactComponent } from './inject-react-component';

function Badge({ text, tone, size }: { text?: string; tone?: string; size?: string }) {
  return (
    <output data-tone={tone} data-size={size}>
      {text}
    </output>
  );
}

@Component({
  selector: 'test-badge',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class BadgeBridge {
  readonly text = input<string>();
  readonly tone = input<string>();
  readonly react = injectReactComponent(Badge, { props: () => ({ size: 'bridge' }) });
}

@Directive({ selector: '[testLoud]' })
class Loud {
  readonly testLoud = input('loud');
  constructor() {
    contributeReactProps(() => ({ tone: this.testLoud() }));
  }
}

@Directive({ selector: '[testSized]' })
class Sized {
  constructor() {
    contributeReactProps(() => ({ size: 'directive', text: 'from directive' }));
  }
}

function output(el: HTMLElement): HTMLOutputElement {
  const found = el.querySelector('output');
  if (!found) throw new Error('nothing rendered');
  return found;
}

afterEach(() => TestBed.resetTestingModule());

describe('contributeReactProps', () => {
  it('adds props from a directive on the bridge host and updates them in place', async () => {
    @Component({
      imports: [BadgeBridge, Loud],
      template: '<test-badge text="hi" [testLoud]="tone()" />',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Host {
      readonly tone = signal('loud');
    }
    const fixture = TestBed.createComponent(Host);
    await flush();
    const el = fixture.nativeElement as HTMLElement;
    const before = output(el);
    expect(before.dataset['tone']).toBe('loud');

    fixture.componentInstance.tone.set('quiet');
    await flush();

    expect(output(el)).toBe(before);
    expect(before.dataset['tone']).toBe('quiet');
  });

  it('overrides mapped inputs and is overridden by the bridge props option', async () => {
    @Component({
      imports: [BadgeBridge, Sized],
      template: '<test-badge text="from input" testSized />',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await flush();
    const el = output(fixture.nativeElement as HTMLElement);

    expect(el.textContent).toBe('from directive');
    expect(el.dataset['size']).toBe('bridge');
  });

  it('works for host directives of the bridge', async () => {
    @Component({
      selector: 'test-loud-badge',
      template: '',
      hostDirectives: [{ directive: Loud, inputs: ['testLoud: tone'] }],
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class LoudBadge {
      readonly react = injectReactComponent(Badge);
    }
    @Component({
      imports: [LoudBadge],
      template: '<test-loud-badge tone="host" />',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Host {}
    const fixture = TestBed.createComponent(Host);
    await flush();

    expect(output(fixture.nativeElement as HTMLElement).dataset['tone']).toBe('host');
  });
});
