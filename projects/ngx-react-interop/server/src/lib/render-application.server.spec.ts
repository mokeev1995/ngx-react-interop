import {
  ChangeDetectionStrategy,
  Component,
  destroyPlatform,
  input,
  provideZonelessChangeDetection,
} from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { createElement, type ReactNode } from 'react';
import { injectReactComponent } from 'ngx-react-interop';
import { provideReactInteropServer } from './provide-react-interop-server';

function Button({ label, children }: { label?: string; children?: ReactNode }) {
  return createElement('div', { className: 'btn' }, label, children);
}

@Component({
  selector: 'test-button',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonBridge {
  readonly label = input<string>();
  readonly react = injectReactComponent(Button);
}

@Component({
  selector: 'app-root',
  imports: [ButtonBridge],
  template: `<test-button label="outer"> angular <test-button label="inner" /> </test-button>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Root {}

async function render(): Promise<string> {
  return renderApplication(
    (context) =>
      bootstrapApplication(
        Root,
        {
          providers: [
            provideZonelessChangeDetection(),
            provideServerRendering(),
            provideReactInteropServer(),
          ],
        },
        context,
      ),
    { document: '<html><head></head><body><app-root></app-root></body></html>' },
  );
}

describe('Angular SSR integration (real server DOM)', () => {
  afterEach(() => destroyPlatform());

  it('puts React markup into the document, marks hosts and sets the transfer state', async () => {
    const html = await render();

    expect(html).toContain('class="btn"');
    expect(html).toContain('outer');
    expect(html).toContain('inner');
    expect(html).toMatch(/<test-button[^>]*ngskiphydration/i);
    expect(html).toContain('ngx-react-interop:ssr');
    expect(html).not.toContain('nri-ssr-portal');
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const [outer, inner] = Array.from(doc.querySelectorAll('test-button'));
    expect(outer?.querySelector('.btn')?.textContent).toContain('outer');
    expect(inner?.querySelector('.btn')?.textContent).toBe('inner');
    expect(outer?.querySelector('.btn')?.contains(inner ?? null)).toBe(true);
  });

  it('keeps hydration annotations out of the bridge subtree', async () => {
    const html = await render();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const host = doc.querySelector('test-button')!;
    expect(host.querySelector('[ngh]')).toBeNull();
  });
});
