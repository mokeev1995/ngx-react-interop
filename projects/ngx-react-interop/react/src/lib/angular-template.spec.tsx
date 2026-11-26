import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  OnDestroy,
  TemplateRef,
  signal,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render } from '@testing-library/react';
import { flush } from '../../../test/act';
import { withInjector } from '../../../test/with-injector';
import { AngularTemplate } from './angular-template';

let destroyed = 0;

@Directive({ selector: '[testTrackDestroy]' })
class TrackDestroy implements OnDestroy {
  ngOnDestroy(): void {
    destroyed++;
  }
}

@Component({
  imports: [TrackDestroy],
  template: `<ng-template #greeting let-name let-punctuation="punctuation">
    <b testTrackDestroy>Hello {{ name }}{{ punctuation }}</b
    ><i>{{ suffix() }}</i>
  </ng-template>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Templates {
  readonly suffix = signal('!');
  readonly greeting =
    viewChild.required<TemplateRef<{ $implicit: string; punctuation?: string }>>('greeting');
}

function setup() {
  const fixture = TestBed.createComponent(Templates);
  fixture.detectChanges();
  return fixture.componentInstance;
}

beforeEach(() => {
  destroyed = 0;
});

describe('AngularTemplate', () => {
  it('renders an Angular template where it is placed in the React tree', async () => {
    const templates = setup();
    const { container } = render(
      <p>
        before
        <AngularTemplate template={templates.greeting()} context={{ $implicit: 'Ann' }} />
        after
      </p>,
      { wrapper: withInjector() },
    );
    await flush();

    expect(container.querySelector('p')?.textContent).toBe('beforeHello Ann!after');
  });

  it('updates the context in place', async () => {
    const templates = setup();
    const view = (name: string) => (
      <AngularTemplate
        template={templates.greeting()}
        context={{ $implicit: name, punctuation: '?' }}
      />
    );
    const { container, rerender } = render(view('Ann'), { wrapper: withInjector() });
    await flush();
    const bold = container.querySelector('b');

    rerender(view('Bob'));
    await flush();

    expect(container.querySelector('b')).toBe(bold);
    expect(bold?.textContent).toBe('Hello Bob?');
  });

  it('keeps Angular signals in the template live', async () => {
    const templates = setup();
    const { container } = render(
      <AngularTemplate template={templates.greeting()} context={{ $implicit: 'Ann' }} />,
      { wrapper: withInjector() },
    );
    await flush();

    templates.suffix.set('?!');
    await flush();

    expect(container.querySelector('i')?.textContent).toBe('?!');
  });

  it('destroys the view on unmount, symmetrically in StrictMode', async () => {
    const templates = setup();
    const { container, unmount } = render(
      <AngularTemplate template={templates.greeting()} context={{ $implicit: 'Ann' }} />,
      { wrapper: withInjector() },
    );
    await flush();
    const createdAndDestroyedByStrictMode = destroyed;

    unmount();

    expect(destroyed).toBe(createdAndDestroyedByStrictMode + 1);
    expect(container.querySelector('b')).toBeNull();
  });
});
