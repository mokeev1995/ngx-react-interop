import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ErrorHandler,
  PLATFORM_ID,
  contentChildren,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  Children,
  cloneElement,
  createElement,
  isValidElement,
  useEffect,
  type ReactNode,
} from 'react';
import { flush } from '../../../test/act';
import { contributeReactProps } from './contribute-react-props';
import { injectReactComponent } from './inject-react-component';
import { injectReactProps } from './inject-react-props';

interface StepProps {
  label?: string;
  tone?: string;
  index?: number;
  active?: boolean;
  onPick?: (index: number, label: string) => void;
  onToggle?: (event: string, value: boolean) => void;
}

let stepMounts = 0;
function Step({ label = 'default', index, active, onPick }: StepProps) {
  useEffect(() => {
    stepMounts++;
  }, []);
  return (
    <li data-active={String(!!active)}>
      <button onClick={() => onPick?.(index ?? -1, label)}>
        {index}:{label}
      </button>
    </li>
  );
}

/** A React parent that clones its children, as MUI `Tabs` or `Stepper` do. */
function Steps({ children, activeStep }: { children?: ReactNode; activeStep?: number }) {
  return (
    <ol>
      {Children.map(children, (child, index) =>
        isValidElement<StepProps>(child)
          ? cloneElement(child, { index, active: index === activeStep })
          : child,
      )}
    </ol>
  );
}

@Component({
  selector: 'test-step',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class StepConfig {
  readonly label = input<string>();
  readonly tone = input<string>();
  readonly picked = output<number>();
  readonly props = injectReactProps(Step, {
    outputs: { picked: { prop: 'onPick', map: (index: number) => index } },
  });
}

@Directive({ selector: '[testTone]' })
class Tone {
  readonly testTone = input('');
  constructor() {
    contributeReactProps<StepProps>(() => ({ tone: this.testTone() }));
  }
}

@Component({
  imports: [StepConfig, Tone],
  template: `<test-step [label]="label()" testTone="loud" (picked)="picks.push($event)" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class SingleHost {
  readonly label = signal<string | undefined>('one');
  readonly picks: number[] = [];
  readonly step = viewChild.required(StepConfig);
}

@Component({
  selector: 'test-steps',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class StepsBridge {
  readonly activeStep = model(0);
  readonly steps = contentChildren(StepConfig);
  readonly react = injectReactComponent(Steps, {
    exclude: ['steps'],
    props: () => ({
      children: this.steps().map((step, key) => createElement(Step, { key, ...step.props() })),
    }),
  });
}

@Component({
  imports: [StepsBridge, StepConfig],
  template: `<test-steps [activeStep]="active()">
    @for (label of labels(); track label) {
      <test-step [label]="label" (picked)="active.set($event)" />
    }
  </test-steps>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CollectingHost {
  readonly labels = signal(['a', 'b', 'c']);
  readonly active = signal(0);
}

async function render<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await flush();
  await flush();
  return { fixture, host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

beforeEach(() => {
  stepMounts = 0;
});

afterEach(() => {
  TestBed.resetTestingModule();
});

describe('injectReactProps', () => {
  it('maps signal inputs to props and updates them', async () => {
    const { host } = await render(SingleHost);
    expect(host.step().props()).toMatchObject({ label: 'one' });

    host.label.set('two');
    await flush();

    expect(host.step().props()).toMatchObject({ label: 'two' });
  });

  it('omits undefined inputs', async () => {
    const { host } = await render(SingleHost);
    host.label.set(undefined);
    await flush();
    expect('label' in host.step().props()).toBe(false);
  });

  it('includes props contributed by directives on the same host', async () => {
    const { host } = await render(SingleHost);
    expect(host.step().props()).toMatchObject({ tone: 'loud' });
  });

  it('maps outputs to callbacks that emit', async () => {
    const { host } = await render(SingleHost);
    host.step().props().onPick?.(2, 'x');
    expect(host.picks).toEqual([2]);
  });

  it('does not mount anything', async () => {
    const { el } = await render(SingleHost);
    expect(el.querySelector('test-step')?.innerHTML).toBe('');
    expect(stepMounts).toBe(0);
  });

  it('applies exclude and the props option like injectReactComponent', async () => {
    @Component({
      selector: 'test-step-options',
      template: '',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class WithOptions {
      readonly label = input('mapped');
      readonly tone = input('hidden');
      readonly props = injectReactProps(Step, {
        exclude: ['tone'],
        props: () => ({ label: `${this.label()}!` }),
      });
    }
    const { host } = await render(WithOptions);
    expect(host.props()).toEqual({ label: 'mapped!' });
  });

  it('works on the server', async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    const { host } = await render(SingleHost);
    expect(host.step().props()).toMatchObject({ label: 'one', tone: 'loud' });
  });

  it('reports a call outside of a component when props are read', async () => {
    @Directive({ selector: '[testMisplaced]' })
    class Misplaced {
      readonly props = injectReactProps(Step);
    }
    @Component({
      imports: [Misplaced],
      template: '<span testMisplaced></span>',
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Host {
      readonly misplaced = viewChild.required(Misplaced);
    }
    const errors: unknown[] = [];
    TestBed.configureTestingModule({
      providers: [
        { provide: ErrorHandler, useValue: { handleError: (e: unknown) => errors.push(e) } },
      ],
    });
    const { host } = await render(Host);

    expect(() => host.misplaced().props()).toThrow(/must be called in a component/);
  });

  describe('children collected by a parent bridge', () => {
    it('renders collected children that the React parent clones', async () => {
      const { el } = await render(CollectingHost);
      const items = [...el.querySelectorAll('li')];

      expect(items.map((li) => li.textContent)).toEqual(['0:a', '1:b', '2:c']);
      expect(items.map((li) => li.dataset['active'])).toEqual(['true', 'false', 'false']);
      expect(el.querySelector('ol > li')).not.toBeNull();
    });

    it('emits outputs of collected children', async () => {
      const { el, host } = await render(CollectingHost);
      el.querySelectorAll('button')[2]?.click();
      await flush();

      expect(host.active()).toBe(2);
      expect(el.querySelectorAll('li')[2]?.dataset['active']).toBe('true');
    });

    it('follows @for when children are added and removed', async () => {
      const { el, host } = await render(CollectingHost);
      host.labels.set(['c', 'd']);
      await flush();
      await flush();

      expect([...el.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['0:c', '1:d']);
    });
  });
});
