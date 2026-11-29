---
keyword: TestingRuPage
---

В `ngx-react-interop/testing` два хелпера для unit-тестов компонентов-мостов (Vitest или Jest с `TestBed`).

- `provideReactInteropTesting(...features)` — это `provideReactInterop` для тестов. Он сообщает React, что обновления обёрнуты в `act()` (поэтому нет предупреждений «not wrapped in act»), и рендерит в StrictMode, так что эффект без очистки падает в тесте так же, как в разработке. Принимает те же features, например `withReactProviders(...)`.
- `flushReact(rounds = 3)` выполняет change detection Angular и запланированные рендеры React внутри `act()`. Ожидайте его после создания компонента или смены сигнала, перед проверкой DOM.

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

## Советы

- React, который рендерит мост, находится в DOM элемента-хоста, поэтому запрашивайте `fixture.nativeElement` (или используйте Testing Library на нём).
- Загрузчики ресурсов завершаются за несколько микрозадач: подождите макрозадачу (`await new Promise((r) => setTimeout(r))`) перед `flushReact()`.
- Для хуков `ngx-react-interop/react` вне моста оберните `renderHook` в `InjectorContext` с `TestBed.inject(Injector)`.
- Для роутинга используйте `provideRouter`, `provideLocationMocks()` и `RouterTestingHarness`, а `TestBed.inject(Router).initialNavigation()` вызывайте, если тест использует back/forward.
