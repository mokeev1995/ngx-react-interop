---
name: tdd
description: Red-green-refactor workflow for ngx-react-interop. Use before writing or changing any library or showcase code (features, fixes, refactors).
---

# TDD in this repo

1. **List the behaviours** you are about to implement as test names (one `it` per behaviour) in the plan or the spec file.
2. **Red.** Write ONE failing test next to the code (`foo.ts` → `foo.spec.ts`; React-side → `foo.spec.tsx`). Run it and watch it fail for the right reason:
   ```bash
   npx ng test ngx-react-interop --watch=false --include='**/foo.spec.ts'
   ```
3. **Green.** Write the simplest code that passes. No extra features (YAGNI).
4. **Refactor.** Remove duplication and improve names with the tests green. Re-run the file, then `npm test`.
5. Repeat until the list is done. Then `npm run test:coverage` (≥ 90% gate).

## Server rendering tests

To test server output use `renderOnServer(Component, providers)` from `projects/ngx-react-interop/test/server.ts` (jsdom DOM, `PLATFORM_ID = 'server'`, `provideReactInteropServer()`). Specs that need the real server DOM (`renderApplication`) are named `*.server.spec.ts`, one scenario per file (Angular keeps hydration state in module globals).

## Templates

Angular host + React (zoneless):

```ts
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { act } from 'react';

@Component({ imports: [MyBridge], template: '<my-bridge [label]="label()" />' })
class Host {
  readonly label = signal('a');
}

it('passes inputs to React props', async () => {
  const fixture = TestBed.createComponent(Host);
  await act(async () => fixture.whenStable());
  fixture.componentInstance.label.set('b');
  await act(async () => fixture.whenStable());
  expect(fixture.nativeElement.textContent).toContain('b');
});
```

React hook (`.spec.tsx`):

```tsx
import { renderHook, act } from '@testing-library/react';
import { StrictMode } from 'react';

const { result, unmount } = renderHook(() => useSignal(sig), {
  wrapper: withInjector(), // test/with-injector.tsx: StrictMode + TestBed injector
});
```

## Rules

- Every bug fix starts with a test that reproduces it.
- Test behaviour through public API; do not test private fields.
- Always cover: cleanup on destroy/unmount, StrictMode double effects, server platform (`PLATFORM_ID = 'server'`) where DOM is touched.
