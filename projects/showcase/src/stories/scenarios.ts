/**
 * The scenario matrix: every supported library scenario and the MUI stories that demonstrate it.
 * `scenarios.test.ts` fails when a scenario has no working story, a story is not listed here, or a
 * public library export is not covered by any scenario.
 */
export interface Scenario {
  /** What a user wants to do. */
  readonly name: string;
  /** Public library exports the scenario demonstrates. */
  readonly api: readonly string[];
  /** Story ids (`<title>--<story>`, as in the Storybook URL). */
  readonly stories: readonly string[];
}

export const scenarios: readonly Scenario[] = [
  {
    name: 'Inputs → props, outputs → callbacks',
    api: ['injectReactComponent'],
    stories: ['bridges-inputs-and-outputs--button', 'bridges-inputs-and-outputs--chip'],
  },
  {
    name: 'Two-way binding with model()',
    api: ['injectReactComponent'],
    stories: ['bridges-two-way-binding-model--slider'],
  },
  {
    name: 'Ad-hoc <react-component>',
    api: ['ReactComponentHost'],
    stories: ['bridges-ad-hoc-react-component--chip'],
  },
  {
    name: 'React ref / imperative API',
    api: ['injectReactComponent'],
    stories: ['bridges-ref--focus'],
  },
  {
    name: 'Props from directives',
    api: ['contributeReactProps'],
    stories: ['bridges-props-from-directives--loading'],
  },
  {
    name: 'Children that a React parent clones (collected by the parent bridge)',
    api: ['injectReactProps'],
    stories: ['bridges-collected-children--tabs'],
  },
  {
    name: 'Root React contexts, reactive provider props',
    api: ['provideReactInterop', 'withReactProviders', 'reactProvider'],
    stories: ['contexts-root-providers--theme'],
  },
  {
    name: 'StrictMode',
    api: ['withStrictMode'],
    stories: ['contexts-strict-mode--enabled'],
  },
  {
    name: 'React errors → Angular ErrorHandler',
    api: ['provideReactInterop'],
    stories: ['core-error-handling--render-error'],
  },
  {
    name: 'Angular DI in React (services, tokens, component providers)',
    api: ['useInject', 'useInjector'],
    stories: ['angular-data-in-react-dependency-injection--snackbar'],
  },
  {
    name: 'Angular signals in React',
    api: ['useSignal', 'useWritableSignal'],
    stories: ['angular-data-in-react-signals--shared-counter'],
  },
  {
    name: 'RxJS Observables in React',
    api: ['useObservable'],
    stories: ['angular-data-in-react-observables--progress'],
  },
  {
    name: 'Angular resource() in React',
    api: ['useResource'],
    stories: ['angular-data-in-react-resources--user-list'],
  },
  {
    name: 'ng-content → children',
    api: ['injectReactComponent'],
    stories: ['content-children-ng-content--button-content'],
  },
  {
    name: 'Named slots and render props',
    api: ['ReactSlot'],
    stories: [
      'content-slots-and-render-props--named-slots',
      'content-slots-and-render-props--render-prop',
    ],
  },
  {
    name: 'Angular templates in React render props (AngularTemplate)',
    api: ['AngularTemplate'],
    stories: ['content-option-templates--autocomplete'],
  },
  {
    name: 'Nested bridges see the parent React context',
    api: ['injectReactComponent'],
    stories: ['content-nested-bridges--list-and-radio-group'],
  },
  {
    name: 'MUI portals (Dialog) with Angular content',
    api: ['injectReactComponent'],
    stories: ['content-dialog-portal-to-body--delete-confirmation'],
  },
  {
    name: 'Angular components inside React (AngularComponent)',
    api: ['AngularComponent'],
    stories: ['angular-in-react-angularcomponent--price-tag'],
  },
  {
    name: 'Nested React scope (<react-scope>)',
    api: ['ReactScope'],
    stories: ['contexts-nested-scope--section-theme'],
  },
  {
    name: 'Route-level React scope (provideReactScope)',
    api: ['provideReactScope'],
    stories: ['contexts-route-scope--lazy-route'],
  },
  {
    name: 'Reactive / template-driven forms (ControlValueAccessor)',
    api: ['ReactValueAccessor'],
    stories: ['forms-reactive-forms--text-field'],
  },
  {
    name: 'Signal Forms (FormValueControl, FormCheckboxControl)',
    api: ['formErrorProps'],
    stories: ['forms-signal-forms--signup'],
  },
  {
    name: 'Angular Router from React (links, location, route params, guards)',
    api: [
      'AngularLocationSource',
      'AngularLink',
      'useAngularLocation',
      'useAngularNavigate',
      'useRouteParams',
      'useQueryParams',
      'useRouteData',
    ],
    stories: ['routing-angular-router-in-react--tabs-and-guard'],
  },
  {
    name: 'React Router sub-app under the Angular Router',
    api: ['AngularRouter', 'withReactRouter'],
    stories: ['routing-react-router--sub-app'],
  },
  {
    name: 'TanStack Router sub-app under the Angular Router',
    api: ['createAngularHistory'],
    stories: ['routing-tanstack-router--sub-app'],
  },
  {
    name: 'Server-side rendering and prerendering',
    api: ['provideReactInteropServer'],
    stories: ['ssr-server-output--prerendered'],
  },
];
