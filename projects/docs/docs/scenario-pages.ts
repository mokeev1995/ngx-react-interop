/**
 * Сценарий → страницы документации. Поле `name` должно совпадать с `Scenario.name` из
 * `@showcase/stories/scenarios` (проверяет `test/docs-structure.spec.ts`).
 */
export interface ScenarioPage {
  readonly name: string;
  readonly nameRu: string;
  /** Ключевое слово английской страницы, например `*BridgingComponentsPage`. */
  readonly en: string;
  /** Ключевое слово русской страницы. */
  readonly ru: string;
  /** Класс демки, если у сценария есть живая демка. */
  readonly demo?: string;
}

export const scenarioPages: readonly ScenarioPage[] = [
  {
    name: 'Inputs → props, outputs → callbacks',
    nameRu: 'Входы → props, выходы → callbacks',
    en: '*BridgingComponentsPage',
    ru: '*BridgingComponentsRuPage',
    demo: 'ButtonDemo',
  },
  {
    name: 'Two-way binding with model()',
    nameRu: 'Двусторонняя привязка через model()',
    en: '*BridgingComponentsPage',
    ru: '*BridgingComponentsRuPage',
    demo: 'SliderDemo',
  },
  {
    name: 'Ad-hoc <react-component>',
    nameRu: 'Разовый <react-component>',
    en: '*BridgingComponentsPage',
    ru: '*BridgingComponentsRuPage',
    demo: 'AdHocChipDemo',
  },
  {
    name: 'React ref / imperative API',
    nameRu: 'React ref / императивный API',
    en: '*BridgingComponentsPage',
    ru: '*BridgingComponentsRuPage',
    demo: 'RefFocusDemo',
  },
  {
    name: 'Props from directives',
    nameRu: 'Props из директив',
    en: '*BridgingComponentsPage',
    ru: '*BridgingComponentsRuPage',
    demo: 'PropsFromDirectivesDemo',
  },
  {
    name: 'Children that a React parent clones (collected by the parent bridge)',
    nameRu: 'Дочерние элементы, которые клонирует React-родитель (их собирает родительский мост)',
    en: '*BridgingComponentsPage',
    ru: '*BridgingComponentsRuPage',
    demo: 'CollectedChildrenDemo',
  },
  {
    name: 'Root React contexts, reactive provider props',
    nameRu: 'Корневые React-контексты, реактивные props провайдеров',
    en: '*ReactContextsPage',
    ru: '*ReactContextsRuPage',
    demo: 'RootProvidersDemo',
  },
  {
    name: 'StrictMode',
    nameRu: 'StrictMode',
    en: '*ReactContextsPage',
    ru: '*ReactContextsRuPage',
    demo: 'StrictModeDemo',
  },
  {
    name: 'React errors → Angular ErrorHandler',
    nameRu: 'Ошибки React → Angular ErrorHandler',
    en: '*ReactContextsPage',
    ru: '*ReactContextsRuPage',
    demo: 'ErrorHandlingDemo',
  },
  {
    name: 'Angular DI in React (services, tokens, component providers)',
    nameRu: 'Angular DI в React (сервисы, токены, провайдеры компонента)',
    en: '*AngularDataPage',
    ru: '*AngularDataRuPage',
    demo: 'DependencyInjectionDemo',
  },
  {
    name: 'Angular signals in React',
    nameRu: 'Сигналы Angular в React',
    en: '*AngularDataPage',
    ru: '*AngularDataRuPage',
    demo: 'SignalsDemo',
  },
  {
    name: 'RxJS Observables in React',
    nameRu: 'RxJS Observable в React',
    en: '*AngularDataPage',
    ru: '*AngularDataRuPage',
    demo: 'ObservablesDemo',
  },
  {
    name: 'Angular resource() in React',
    nameRu: 'Angular resource() в React',
    en: '*AngularDataPage',
    ru: '*AngularDataRuPage',
    demo: 'ResourcesDemo',
  },
  {
    name: 'ng-content → children',
    nameRu: 'ng-content → children',
    en: '*ContentPage',
    ru: '*ContentRuPage',
    demo: 'ChildrenDemo',
  },
  {
    name: 'Named slots and render props',
    nameRu: 'Именованные слоты и render props',
    en: '*ContentPage',
    ru: '*ContentRuPage',
    demo: 'NamedSlotsDemo',
  },
  {
    name: 'Angular templates in React render props (AngularTemplate)',
    nameRu: 'Шаблоны Angular в render props React (AngularTemplate)',
    en: '*ContentPage',
    ru: '*ContentRuPage',
    demo: 'OptionTemplatesDemo',
  },
  {
    name: 'Nested bridges see the parent React context',
    nameRu: 'Вложенные мосты видят React-контекст родителя',
    en: '*ContentPage',
    ru: '*ContentRuPage',
    demo: 'NestedBridgesDemo',
  },
  {
    name: 'MUI portals (Dialog) with Angular content',
    nameRu: 'Порталы MUI (Dialog) с контентом Angular',
    en: '*ContentPage',
    ru: '*ContentRuPage',
    demo: 'DialogDemo',
  },
  {
    name: 'Angular components inside React (AngularComponent)',
    nameRu: 'Компоненты Angular внутри React (AngularComponent)',
    en: '*ContentPage',
    ru: '*ContentRuPage',
    demo: 'AngularComponentDemo',
  },
  {
    name: 'Nested React scope (<react-scope>)',
    nameRu: 'Вложенный React-scope (<react-scope>)',
    en: '*ReactContextsPage',
    ru: '*ReactContextsRuPage',
    demo: 'NestedScopeDemo',
  },
  {
    name: 'Route-level React scope (provideReactScope)',
    nameRu: 'React-scope маршрута (provideReactScope)',
    en: '*ReactContextsPage',
    ru: '*ReactContextsRuPage',
    demo: 'RouteScopeDemo',
  },
  {
    name: 'Reactive / template-driven forms (ControlValueAccessor)',
    nameRu: 'Reactive и template-driven формы (ControlValueAccessor)',
    en: '*FormsPage',
    ru: '*FormsRuPage',
    demo: 'ReactiveFormsDemo',
  },
  {
    name: 'Signal Forms (FormValueControl, FormCheckboxControl)',
    nameRu: 'Signal Forms (FormValueControl, FormCheckboxControl)',
    en: '*FormsPage',
    ru: '*FormsRuPage',
    demo: 'SignalFormsDemo',
  },
  {
    name: 'Angular Router from React (links, location, route params, guards)',
    nameRu: 'Angular Router из React (ссылки, location, параметры маршрута, guards)',
    en: '*RoutingPage',
    ru: '*RoutingRuPage',
    demo: 'AngularRouterDemo',
  },
  {
    name: 'React Router sub-app under the Angular Router',
    nameRu: 'Подприложение на React Router под Angular Router',
    en: '*RoutingPage',
    ru: '*RoutingRuPage',
    demo: 'ReactRouterDemo',
  },
  {
    name: 'TanStack Router sub-app under the Angular Router',
    nameRu: 'Подприложение на TanStack Router под Angular Router',
    en: '*RoutingPage',
    ru: '*RoutingRuPage',
    demo: 'TanStackRouterDemo',
  },
  {
    name: 'Server-side rendering and prerendering',
    nameRu: 'Серверный рендеринг и prerender',
    en: '*ServerRenderingPage',
    ru: '*ServerRenderingRuPage',
    demo: 'ServerOutputDemo',
  },
];
