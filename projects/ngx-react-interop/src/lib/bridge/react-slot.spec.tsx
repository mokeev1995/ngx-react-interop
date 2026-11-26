import { ChangeDetectionStrategy, Component, ErrorHandler, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { createContext, use, type ReactNode } from 'react';
import { flush } from '../../../test/act';
import { injectReactComponent } from './inject-react-component';
import { ReactSlot } from './react-slot';

const Frame = createContext('none');

function Labeled({ icon, children = 'no label' }: { icon?: ReactNode; children?: ReactNode }) {
  return (
    <button>
      {icon}
      <span>{children}</span>
    </button>
  );
}
function Formatter({
  value,
  format,
}: {
  value?: number;
  format?: (value: number | undefined, unit: string) => ReactNode;
}) {
  return <output>{format ? format(value, 'kg') : value}</output>;
}
function Framed({ frame }: { frame?: ReactNode }) {
  return <Frame value="framed">{frame}</Frame>;
}
function FrameProbe({ label }: { label?: string }) {
  return (
    <em>
      {label}:{use(Frame)}
    </em>
  );
}

@Component({
  selector: 'test-labeled',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class LabeledBridge {
  readonly react = injectReactComponent(Labeled);
}

@Component({
  selector: 'test-formatter',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormatterBridge {
  readonly value = input<number>();
  readonly react = injectReactComponent(Formatter);
}

@Component({
  selector: 'test-framed',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FramedBridge {
  readonly react = injectReactComponent(Framed);
}

@Component({
  selector: 'test-frame-probe',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FrameProbeBridge {
  readonly label = input<string>();
  readonly react = injectReactComponent(FrameProbe);
}

async function render<T>(type: new () => T) {
  const fixture = TestBed.createComponent(type);
  await flush();
  return { host: fixture.componentInstance, el: fixture.nativeElement as HTMLElement };
}

afterEach(() => TestBed.resetTestingModule());

describe('reactSlot', () => {
  @Component({
    imports: [LabeledBridge, ReactSlot],
    template: `<test-labeled>
      @if (withIcon()) {
        <ng-template reactSlot="icon"
          ><i>{{ glyph() }}</i></ng-template
        >
      }
      Save
    </test-labeled>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
  })
  class IconHost {
    readonly withIcon = signal(true);
    readonly glyph = signal('★');
  }

  it('passes an Angular template as a ReactNode prop', async () => {
    const { el } = await render(IconHost);
    expect(el.querySelector('button > span[data-nri-view] > i')?.textContent).toBe('★');
    expect(el.querySelector('button > span:last-child')?.textContent?.trim()).toBe('Save');
  });

  it('keeps the template live and removes the prop with the template', async () => {
    const { el, host } = await render(IconHost);
    host.glyph.set('☆');
    await flush();
    expect(el.querySelector('button i')?.textContent).toBe('☆');

    host.withIcon.set(false);
    await flush();
    expect(el.querySelector('button i')).toBeNull();
    expect(el.querySelector('button')?.textContent?.trim()).toBe('Save');
  });

  it('does not count slot templates as children', async () => {
    @Component({
      imports: [LabeledBridge, ReactSlot],
      template: `<test-labeled
        ><ng-template reactSlot="icon"><i>★</i></ng-template></test-labeled
      >`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class OnlySlot {}
    const { el } = await render(OnlySlot);
    expect(el.querySelector('button > span:last-child')?.textContent).toBe('no label');
  });

  it('turns a template with params into a render prop', async () => {
    @Component({
      imports: [FormatterBridge, ReactSlot],
      template: `<test-formatter [value]="value()">
        <ng-template reactSlot="format" [reactSlotParams]="['value', 'unit']" let-v let-unit="unit">
          <b>{{ v }} {{ unit }}</b>
        </ng-template>
      </test-formatter>`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class RenderProp {
      readonly value = signal(5);
    }
    const { el, host } = await render(RenderProp);
    const bold = el.querySelector('output b');
    expect(bold?.textContent).toBe('5 kg');

    host.value.set(6);
    await flush();

    expect(el.querySelector('output b')).toBe(bold);
    expect(bold?.textContent).toBe('6 kg');
  });

  it('renders bridges inside a slot at the slot position of the React tree', async () => {
    @Component({
      imports: [FramedBridge, FrameProbeBridge, ReactSlot],
      template: `<test-framed>
        <ng-template reactSlot="frame"><test-frame-probe label="inside" /></ng-template>
      </test-framed>`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Nested {}
    const { el } = await render(Nested);
    expect(el.querySelector('test-frame-probe em')?.textContent).toBe('inside:framed');
  });

  it('reports a slot that is not inside a bridge', async () => {
    const errors: unknown[] = [];
    TestBed.configureTestingModule({
      providers: [
        { provide: ErrorHandler, useValue: { handleError: (e: unknown) => errors.push(e) } },
      ],
    });
    @Component({
      imports: [ReactSlot],
      template: `<div><ng-template reactSlot="icon">x</ng-template></div>`,
      changeDetection: ChangeDetectionStrategy.OnPush,
    })
    class Orphan {}

    await render(Orphan);

    expect(String(errors[0])).toContain('reactSlot="icon" must be inside a bridge');
  });
});
