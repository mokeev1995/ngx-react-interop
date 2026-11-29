---
keyword: ReactContextsRuPage
---

В React-приложении провайдеры (`ThemeProvider`, `QueryClientProvider`, …) оборачивают приложение один раз. `ngx-react-interop` сохраняет этот подход: все мосты рендерятся в **одно общее дерево React**, поэтому провайдеры объявляются один раз в конфигурации приложения.

```ts
// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideReactInterop(
      withReactProviders(
        reactProvider(QueryClientProvider, { client: queryClient }),
        reactProvider(ThemeProvider, () => ({ theme: inject(AppTheme).muiTheme() })),
        reactProvider(CssBaseline),
      ),
    ),
  ],
};
```

- Провайдеры вкладываются в порядке объявления: первый оборачивает остальные.
- Props — статические или фабрика. Фабрика выполняется в injection context (можно вызывать `inject()`) и перезапускается при изменении прочитанных сигналов. Мосты сохраняют своё состояние.
- `provideReactInterop()` необязателен: без него мосты работают без провайдеров.

{{ NgDocActions.demo("RootProvidersDemo", { expanded: true }) }}

## Вложенные scope

Оберните часть шаблона в `<react-scope [providers]>`, чтобы добавить React-провайдеры для мостов внутри неё, как вложенные провайдеры вокруг части дерева React. Scope вкладываются: внутренние провайдеры оборачивают контент под внешними и под корневыми. Props-фабрики выполняются в injection context элемента и реагируют на сигналы; новый массив `providers` перерисовывает поддерево.

{{ NgDocActions.demo("NestedScopeDemo", { expanded: true }) }}

## Scope маршрутов

`provideReactScope(...providers)` в `providers` маршрута (ленивого или нет) добавляет React-провайдеры для всего, что рендерит этот маршрут. Scope дочернего маршрута вкладывается в scope родителя.

```ts
export const routes: Routes = [
  {
    path: 'admin',
    loadComponent: () => import('./admin-page'),
    providers: [provideReactScope(reactProvider(ThemeProvider, { theme: adminTheme }))],
  },
];
```

{{ NgDocActions.demo("RouteScopeDemo", { expanded: true }) }}

Мост рендерится в ближайший `<react-scope>` (или мост) вокруг него в DOM; если его нет — в scope маршрута; если и его нет — в корень. Используйте в scope провайдеры, которые только дают контекст (темы, клиенты, i18n). Провайдер, который оборачивает детей в стилизованный элемент (`ScopedCssBaseline`), не оборачивает контент Angular.

## StrictMode

`withStrictMode()` оборачивает общее дерево в `<StrictMode>` React. Мосты безопасны в StrictMode.

{{ NgDocActions.demo("StrictModeDemo", { expanded: true }) }}

## Ошибки

Ошибки React (ошибки рендера и ошибки, которые React считает неперехваченными или восстанавливаемыми) попадают в `ErrorHandler` Angular. У каждого моста свой error boundary, так что один упавший компонент не роняет остальные.

{{ NgDocActions.demo("ErrorHandlingDemo", { expanded: true, isolated: true }) }}

Общий корень React создаётся лениво, только в браузере, в контейнере `display: contents`, добавленном в `<body>`. Он размонтируется при уничтожении приложения.
