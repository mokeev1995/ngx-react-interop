# Changelog

All notable changes to `ngx-react-interop` are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- `provideReactInterop()` with `withReactProviders()` and `withStrictMode()`: configure the single shared React tree once, at the application level.
- `reactProvider(Component, props | () => props)`: declare React providers; factory props run in an injection context and react to signals.
- Shared React root (internal): created lazily in the browser only, isolates render errors per bridge and reports React errors to Angular `ErrorHandler`, unmounted with the injector.
- Workspace: Angular 22 library (`ngx-react-interop` with entry points `react`, `forms`, `router`, `react-router`, `tanstack-router`, `testing`) and the `showcase` app that hosts Storybook.
- Tooling: Vitest unit tests, Storybook 10 (Vite) with story tests in Chromium, ESLint, Prettier, CI.
