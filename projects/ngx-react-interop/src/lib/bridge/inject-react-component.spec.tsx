import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  // eslint-disable-next-line no-restricted-imports -- verifies the error for decorator inputs
  Input,
  ErrorHandler,
  InjectionToken,
  PLATFORM_ID,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { useEffect, type Ref } from 'react';
import { useInject } from 'ngx-react-interop/react';
import { flush } from '../../../test/act';
import { injectReactComponent } from './inject-react-component';

interface LabelProps {
  text?: string;
  tone?: string;
  onPress?: (event: { id: number }) => void;
  onToggle?: (event: string, value: boolean) => void;
  ref?: Ref<HTMLButtonElement>;
}

let mounts = 0;
function Label({ text = 'default', tone, onPress, onToggle, ref }: LabelProps) {
  useEffect(() => {
    mounts++;
  }, []);
  return (
    <button
      ref={ref}
      data-tone={tone}
      onClick={() => {
        onPress?.({ id: 1 });
        onToggle?.('event', true);
      }}
    >
      {text}
    </button>
  );
}

@Component({
  selector: 'test-label',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelBridge {
  readonly text = input<string>();
  readonly tone = input<string>();
  readonly press = output<{ id: number }>();
  readonly react = injectReactComponent(Label);
}

@Component({
  imports: [LabelBridge],
  template: `@if (shown()) {
    <test-label [text]="text()" [tone]="tone()" (press)="pressed.push($event)" />
  }`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabelHost {
  readonly shown = signal(true);
  readonly text = signal<string | undefined>('hello');
  readonly tone = signal<string | undefined>(undefined);
  readonly pressed: unknown[] = [];
  readonly bridge = viewChild(LabelBridge);
}

async function render<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await flush();
  return { fixture, host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

function button(el: HTMLElement): HTMLButtonElement {
  const found = el.querySelector('button');
  if (!found) throw new Error('no button rendered');
  return found;
}

function collectErrors(): unknown[] {
  const errors: unknown[] = [];
  TestBed.configureTestingModule({
    providers: [
      { provide: ErrorHandler, useValue: { handleError: (e: unknown) => errors.push(e) } },
    ],
  });
  return errors;
}

beforeEach(() => {
  mounts = 0;
});

afterEach(() => {
  TestBed.resetTestingModule();
});

describe('injectReactComponent', () => {
  it('renders the React component inside the host element', async () => {
    const { el } = await render(LabelHost);
    expect(el.querySelector('test-label > button')?.textContent).toBe('hello');
  });

  it('passes signal inputs as props and updates them in place', async () => {
    const { el, host } = await render(LabelHost);
    const before = button(el);

    host.text.set('updated');
    await flush();

    expect(button(el)).toBe(before);
    expect(before.textContent).toBe('updated');
    expect(mounts).toBe(1);
  });

  it('omits undefined inputs so React defaults apply', async () => {
    const { el, host } = await render(LabelHost);
    host.text.set(undefined);
    await flush();

    expect(button(el).textContent).toBe('default');
    expect(host.bridge()?.react.props()).not.toHaveProperty('text');
    expect(host.bridge()?.react.props()).not.toHaveProperty('tone');
  });

  it('maps outputs to on<Output> callbacks that emit', async () => {
    const { el, host } = await render(LabelHost);
    button(el).click();
    await flush();

    expect(host.pressed).toEqual([{ id: 1 }]);
  });

  it('unmounts the React component when the bridge is destroyed', async () => {
    const { el, host } = await render(LabelHost);
    const rendered = button(el);

    host.shown.set(false);
    await flush();

    expect(rendered.isConnected).toBe(false);
  });

  it('exposes the React ref as a signal', async () => {
    const { el, host } = await render(LabelHost);
    expect(host.bridge()?.react.ref()).toBe(button(el));
  });

  it('exposes the current props as a signal', async () => {
    const { host } = await render(LabelHost);
    expect(host.bridge()?.react.props()).toMatchObject({ text: 'hello' });
  });

  it('renames outputs and maps callback arguments', async () => {
    @Component({
      selector: 'test-renamed',
      template: '',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Renamed {
      readonly clicked = output<{ id: number }>();
      readonly toggled = output<boolean>();
      readonly react = injectReactComponent(Label, {
        outputs: {
          clicked: 'onPress',
          toggled: { prop: 'onToggle', map: (_event, value) => value },
        },
      });
    }
    @Component({
      imports: [Renamed],
      template: '<test-renamed (clicked)="events.push($event)" (toggled)="events.push($event)" />',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Host {
      readonly events: unknown[] = [];
    }

    const { el, host } = await render(Host);
    button(el).click();
    await flush();

    expect(host.events).toEqual([{ id: 1 }, true]);
  });

  it('passes model() as a prop and updates it from React', async () => {
    @Component({
      selector: 'test-model',
      template: '',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class ModelBridge {
      readonly text = model('off');
      readonly react = injectReactComponent(Label, {
        outputs: {
          textChange: { prop: 'onToggle', map: (_e, on: boolean) => (on ? 'on' : 'off') },
        },
      });
    }
    @Component({
      imports: [ModelBridge],
      template: '<test-model [(text)]="text" />',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Host {
      readonly text = signal('off');
    }

    const { el, host } = await render(Host);
    expect(button(el).textContent).toBe('off');

    button(el).click();
    await flush();

    expect(host.text()).toBe('on');
    expect(button(el).textContent).toBe('on');
  });

  it('does not pass excluded inputs and outputs', async () => {
    @Component({
      selector: 'test-excluded',
      template: '',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Excluded {
      readonly text = input('hidden');
      readonly tone = input('loud');
      readonly press = output<{ id: number }>();
      readonly react = injectReactComponent(Label, { exclude: ['text', 'press'] });
    }

    const fixture = TestBed.createComponent(Excluded);
    await flush();

    expect(fixture.componentInstance.react.props()).toEqual({
      tone: 'loud',
      ref: expect.any(Function),
    });
  });

  it('merges the props option over the mapped inputs', async () => {
    @Component({
      selector: 'test-custom',
      template: '',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Custom {
      readonly label = input('custom');
      readonly tone = input('quiet');
      readonly react = injectReactComponent(Label, {
        exclude: ['label'],
        props: () => ({ text: this.label().toUpperCase(), tone: 'override' }),
      });
    }

    const fixture = TestBed.createComponent(Custom);
    await flush();
    const el = fixture.nativeElement as HTMLElement;

    expect(button(el).textContent).toBe('CUSTOM');
    expect(button(el).dataset['tone']).toBe('override');
  });

  it('reports an outputs entry that is not an output of the bridge', async () => {
    @Component({
      selector: 'test-typo',
      template: '',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Typo {
      readonly react = injectReactComponent(Label, { outputs: { nope: 'onPress' } });
    }
    const errors = collectErrors();

    TestBed.createComponent(Typo);
    await flush();

    expect(String(errors[0])).toContain('"nope" is not an output of Typo');
  });

  it('reports a call outside of a component', async () => {
    @Directive({ selector: '[testMisplaced]' })
    class Misplaced {
      readonly react = injectReactComponent(Label);
    }
    @Component({
      imports: [Misplaced],
      template: '<span testMisplaced></span>',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Host {}
    const errors = collectErrors();

    TestBed.createComponent(Host);
    await flush();

    expect(String(errors[0])).toContain('must be called in a component');
  });

  it('reports inputs that are not signal inputs', async () => {
    @Component({
      selector: 'test-decorated',
      template: '',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Decorated {
      // eslint-disable-next-line @angular-eslint/prefer-signals
      @Input() text = 'old style';
      readonly react = injectReactComponent(Label);
    }
    const errors = collectErrors();

    TestBed.createComponent(Decorated);
    await flush();

    expect(String(errors[0])).toContain('input "text" of Decorated must be a signal input');
  });

  it('gives React hooks the element injector of the bridge', async () => {
    const TONE = new InjectionToken<string>('TONE');
    function ToneProbe() {
      return <i>{useInject(TONE)}</i>;
    }
    @Component({
      selector: 'test-tone',
      template: '',
      providers: [{ provide: TONE, useValue: 'from the bridge component' }],
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class ToneBridge {
      readonly react = injectReactComponent(ToneProbe);
    }

    const fixture = TestBed.createComponent(ToneBridge);
    await flush();

    expect((fixture.nativeElement as HTMLElement).textContent).toBe('from the bridge component');
  });

  it('renders nothing on the server', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const { el } = await render(LabelHost);
    expect(el.querySelector('test-label')?.innerHTML).toBe('');
  });
});
