// @ts-check
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const reactHooks = require('eslint-plugin-react-hooks');
const storybook = require('eslint-plugin-storybook');

module.exports = defineConfig([
  {
    ignores: [
      'dist/**',
      'coverage/**',
      'storybook-static/**',
      '.angular/**',
      'out-tsc/**',
      'ng-doc/**',
      '.cache/**',
    ],
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.strict,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      // Signal-based API only: no decorator-based inputs/outputs/queries/host bindings.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@angular/core',
              importNames: [
                'Input',
                'Output',
                'ViewChild',
                'ViewChildren',
                'ContentChild',
                'ContentChildren',
                'HostBinding',
                'HostListener',
                'NgZone',
              ],
              message:
                'Use signal APIs (input(), output(), model(), viewChild(), contentChildren(), host: {}) — the library is zoneless and signal-only.',
            },
          ],
        },
      ],
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      '@angular-eslint/prefer-signals': 'error',
      '@angular-eslint/no-input-rename': 'off',
      // Angular classes (components, directives) are legitimately empty when everything lives in metadata.
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  {
    files: ['projects/ngx-react-interop/**/*.ts', 'projects/ngx-react-interop/**/*.tsx'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: ['nri', 'react'], style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: ['nri', 'react'], style: 'kebab-case' },
      ],
    },
  },
  {
    // ADR 0013: bridges, scopes and slots mount through afterHostRender(), never afterNextRender().
    files: ['projects/ngx-react-interop/**/*.ts', 'projects/ngx-react-interop/**/*.tsx'],
    ignores: ['projects/ngx-react-interop/src/lib/internal/after-host-render.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@angular/core',
              importNames: [
                'Input',
                'Output',
                'ViewChild',
                'ViewChildren',
                'ContentChild',
                'ContentChildren',
                'HostBinding',
                'HostListener',
                'NgZone',
              ],
              message:
                'Use signal APIs (input(), output(), model(), viewChild(), contentChildren(), host: {}) — the library is zoneless and signal-only.',
            },
            {
              name: '@angular/core',
              importNames: ['afterNextRender'],
              message: 'Mount through afterHostRender() (ADR 0013).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['projects/showcase/**/*.ts', 'projects/showcase/**/*.tsx'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: ['app', 'mui'], style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: ['app', 'mui'], style: 'kebab-case' },
      ],
    },
  },
  {
    files: ['projects/docs/**/*.ts'],
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: ['docs'], style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: ['docs', 'demo'], style: 'kebab-case' },
      ],
    },
  },
  {
    files: ['**/*.tsx', '**/react/**/*.ts'],
    plugins: { 'react-hooks': reactHooks },
    rules: { ...reactHooks.configs.recommended.rules },
  },
  {
    files: ['**/*.spec.ts', '**/*.spec.tsx', '**/*.stories.ts'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
      // Test-only components and directives use a neutral `test-` prefix.
      '@angular-eslint/component-selector': 'off',
      '@angular-eslint/directive-selector': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
  },
]);
