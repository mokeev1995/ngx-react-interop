import type { Meta, StoryObj } from '@storybook/angular-vite';
import * as core from 'ngx-react-interop';
import * as forms from 'ngx-react-interop/forms';
import * as react from 'ngx-react-interop/react';
import * as reactRouter from 'ngx-react-interop/react-router';
import * as router from 'ngx-react-interop/router';
import * as server from 'ngx-react-interop/server';
import * as tanstackRouter from 'ngx-react-interop/tanstack-router';
import { storyNameFromExport, toId } from 'storybook/internal/csf';
import { expect } from 'storybook/test';
import { sidebarRu } from '../i18n/sidebar';
import { scenarios } from './scenarios';

interface StoryAnnotations {
  readonly play?: unknown;
  readonly globals?: Readonly<Record<string, unknown>>;
  readonly args?: Readonly<Record<string, unknown>>;
  readonly argTypes?: Readonly<Record<string, { readonly control?: unknown }>>;
}

interface CsfModule {
  readonly default: StoryAnnotations & { readonly title: string };
  readonly [exportName: string]: unknown;
}

/**
 * Test-only (tag `!dev`: hidden from the sidebar, run by `npm run test:stories`). Fails when a
 * scenario has no story with a `play` test, a story is not in the matrix, a story arg has no
 * control (without `component` in meta Storybook infers none), or a public export of the library
 * is not demonstrated by any scenario. `/testing` is documented by its own guide instead.
 */
const meta: Meta = {
  title: 'Internal/Scenario matrix',
  tags: ['!dev', '!autodocs'],
};
export default meta;

export const Complete: StoryObj = {
  render: () => ({ template: '' }),
  play: async () => {
    const modules = import.meta.glob<CsfModule>(
      ['./**/*.stories.ts', '!./scenario-matrix.stories.ts'],
      { eager: true },
    );
    const stories = new Map(
      Object.values(modules).flatMap((module) =>
        Object.entries(module)
          .filter(([name]) => name !== 'default' && name !== '__namedExportsOrder')
          // Language variants (`globals: { locale }`) repeat a scenario, they are not new ones.
          .filter(([, story]) => !(story as StoryAnnotations).globals?.['locale'])
          .map(([name, story]): [string, StoryAnnotations] => {
            const annotations = story as StoryAnnotations;
            return [
              toId(module.default.title, storyNameFromExport(name)),
              {
                ...annotations,
                args: { ...module.default.args, ...annotations.args },
                argTypes: { ...module.default.argTypes, ...annotations.argTypes },
              },
            ];
          }),
      ),
    );

    for (const scenario of scenarios) {
      await expect(scenario.stories.length, scenario.name).toBeGreaterThan(0);
      for (const id of scenario.stories) {
        await expect(typeof stories.get(id)?.play, `${id} exists and has play`).toBe('function');
      }
    }

    const listed = new Set(scenarios.flatMap((s) => s.stories));
    await expect([...stories.keys()].filter((id) => !listed.has(id))).toEqual([]);

    const argsWithoutControls = [...stories].flatMap(([id, story]) =>
      Object.entries(story.args ?? {})
        .filter(([name, value]) => typeof value !== 'function' && !story.argTypes?.[name]?.control)
        .map(([name]) => `${id}: ${name}`),
    );
    await expect(argsWithoutControls).toEqual([]);

    // Every sidebar label (title segments and story names) has a Russian translation.
    const labels = new Set(
      Object.values(modules).flatMap((module) => [
        ...module.default.title.split('/'),
        ...Object.keys(module)
          .filter((name) => name !== 'default' && name !== '__namedExportsOrder')
          .filter((name) => !name.startsWith('_')),
      ]),
    );
    await expect([...labels].filter((label) => !(label in sidebarRu))).toEqual([]);

    const covered = new Set(scenarios.flatMap((s) => s.api));
    const exports = [core, react, forms, router, reactRouter, tanstackRouter, server].flatMap((m) =>
      // `ɵ` exports are framework plumbing (Angular's convention), not user-facing API.
      Object.keys(m).filter((name) => !name.startsWith('ɵ')),
    );
    await expect(exports.filter((name) => !covered.has(name))).toEqual([]);
  },
};
