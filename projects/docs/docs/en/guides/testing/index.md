---
keyword: TestingPage
---

`ngx-react-interop/testing` has two helpers for unit tests of bridge components (Vitest or Jest with `TestBed`).

- `provideReactInteropTesting(...features)` is `provideReactInterop` for tests. It tells React that updates are wrapped in `act()` (so there are no "not wrapped in act" warnings) and renders in StrictMode, so an effect that does not clean up fails in the test as it would in development. It accepts the same features, e.g. `withReactProviders(...)`.
- `flushReact(rounds = 3)` runs Angular's change detection and React's scheduled renders inside `act()`. Await it after creating a component or changing a signal, before you assert on the DOM.

```ts
import { TestBed } from '@angular/core/testing';
import { flushReact, provideReactInteropTesting } from 'ngx-react-interop/testing';

it('passes the label to MUI', async () => {
  TestBed.configureTestingModule({ providers: [provideReactInteropTesting()] });
  const fixture = TestBed.createComponent(SaveButton);
  await flushReact();
  expect(fixture.nativeElement.querySelector('button')?.textContent).toBe('Save');

  fixture.componentInstance.label.set('Saved');
  await flushReact();
  expect(fixture.nativeElement.querySelector('button')?.textContent).toBe('Saved');
});
```

## Tips

- React rendered by a bridge is in the DOM of the host element, so query `fixture.nativeElement` (or use Testing Library on it).
- Resource loaders settle over several microtasks: wait a macrotask (`await new Promise((r) => setTimeout(r))`) before `flushReact()`.
- For hooks of `ngx-react-interop/react` outside a bridge, wrap `renderHook` in an `InjectorContext` with `TestBed.inject(Injector)`.
- For routing, use `provideRouter`, `provideLocationMocks()` and `RouterTestingHarness`, and call `TestBed.inject(Router).initialNavigation()` if the test uses back/forward.
