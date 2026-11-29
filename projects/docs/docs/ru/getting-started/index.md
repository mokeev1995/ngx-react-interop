---
keyword: GettingStartedRuPage
---

## Установка

```bash
npm install ngx-react-interop react react-dom @mui/material @emotion/react @emotion/styled
```

Требования: Angular 22+ (zoneless, сигнальные API), React 19+. `@angular/forms`, `@angular/router`, `react-router` и `@tanstack/react-router` — необязательные peer-зависимости, они нужны только тем entry point-ам, которые их используют (см. `*CompatibilityRuPage`).

## 1. Объявите React-провайдеры один раз

`provideReactInterop` необязателен: мосты работают и без него. Используйте его, чтобы обернуть все мосты в ваши React-провайдеры.

```ts
// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideReactInterop(
      withReactProviders(
        reactProvider(ThemeProvider, { theme: createTheme() }),
        reactProvider(CssBaseline),
      ),
    ),
  ],
};
```

## 2. Напишите мост

Мост — это компонент Angular, который вызывает `injectReactComponent` в инициализаторе поля. Компоненты Angular живут в файлах `.ts` (не `.tsx`).

{{ NgDocActions.demo("ButtonDemo", { expanded: true }) }}

## 3. Используйте его

```html
<mui-button variant="contained" (clicked)="save()">Save</mui-button>
```

Props обновляются на месте (без повторного монтирования). Для разового случая без класса-моста используйте `<react-component [component]="Chip" [props]="{ label: 'x' }" />`.

## Что дальше

`*CoreConceptsRuPage` объясняет общее дерево. `*BridgingComponentsRuPage` описывает соглашения для inputs и outputs. В `*RecipesRuPage` — тема MUI, nonce для Emotion и CSP, TanStack Query и ленивая загрузка.
