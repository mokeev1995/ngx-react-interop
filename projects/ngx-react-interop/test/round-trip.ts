import { vi } from 'vitest';
/* eslint-disable @angular-eslint/component-selector -- test components */
/* Shared by the round-trip specs (one file each: Angular keeps hydration state in module globals). */
import {
  ChangeDetectionStrategy,
  Component,
  destroyPlatform,
  input,
  output,
  provideZonelessChangeDetection,
  signal,
  type EnvironmentProviders,
} from '@angular/core';
import { bootstrapApplication, provideClientHydration } from '@angular/platform-browser';
import { provideServerRendering, renderApplication } from '@angular/platform-server';
import { createElement, type ReactNode } from 'react';
import { injectReactComponent } from 'ngx-react-interop';
import { ɵServerRenderContext } from 'ngx-react-interop/react';
import { provideReactInteropServer } from '../server/src/lib/provide-react-interop-server';

function Button({
  label,
  onPress,
  children,
}: {
  label?: string;
  onPress?: () => void;
  children?: ReactNode;
}) {
  return createElement('button', { onClick: onPress }, label, children);
}

@Component({
  selector: 'test-button',
  template: '<ng-content />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class ButtonBridge {
  readonly label = input<string>();
  readonly press = output();
  readonly react = injectReactComponent(Button, { outputs: { press: 'onPress' } });
}

@Component({
  selector: 'app-root',
  imports: [ButtonBridge],
  template: `<test-button [label]="'count ' + count()" (press)="count.set(count() + 1)">
      <i>angular</i>
    </test-button>
    <p>static</p>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Root {
  protected readonly count = signal(0);
}

async function serverHtml(): Promise<string> {
  const html = await renderApplication(
    (context) =>
      bootstrapApplication(
        Root,
        {
          providers: [
            provideZonelessChangeDetection(),
            provideServerRendering(),
            provideClientHydration(),
            provideReactInteropServer(),
          ],
        },
        context,
      ),
    { document: '<html><head></head><body><app-root></app-root></body></html>' },
  );
  destroyPlatform();
  return html;
}

export async function takeOver(providers: EnvironmentProviders[]) {
  const html = await serverHtml();
  // The browser build of `react-dom/static` (used by this test runner) leaves the last context
  // value behind. In production the server and the browser are different processes; here they
  // share React, so reset it before the "browser" starts.
  (ɵServerRenderContext as unknown as { _currentValue: unknown })._currentValue = null;
  document.body.innerHTML = /<body>([\s\S]*)<\/body>/.exec(html)?.[1] ?? '';
  const messages: string[] = [];
  const spies = (['error', 'warn'] as const).map((level) =>
    vi.spyOn(console, level).mockImplementation((...args) => {
      messages.push(args.join(' '));
    }),
  );
  const app = await bootstrapApplication(Root, {
    providers: [provideZonelessChangeDetection(), ...providers],
  });
  await app.whenStable();
  await Promise.resolve();
  return {
    app,
    messages,
    done: () => {
      spies.forEach((spy) => spy.mockRestore());
      app.destroy();
      destroyPlatform();
    },
  };
}
