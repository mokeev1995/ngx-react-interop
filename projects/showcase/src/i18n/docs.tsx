import { useEffect, useState, type ReactNode } from 'react';
import { GLOBALS_UPDATED } from 'storybook/internal/core-events';
import { addons } from 'storybook/preview-api';
import type { LocaleId } from './locale';

interface PreviewGlobals {
  readonly __STORYBOOK_PREVIEW__?: {
    readonly storyStoreValue?: { readonly userGlobals?: { get(): Record<string, unknown> } };
  };
}

function currentLocale(): LocaleId {
  const globals = (globalThis as PreviewGlobals).__STORYBOOK_PREVIEW__?.storyStoreValue
    ?.userGlobals;
  return globals?.get()['locale'] === 'ru' ? 'ru' : 'en';
}

/** The language selected in the toolbar, updated when it changes. For MDX docs pages. */
export function useDocsLocale(): LocaleId {
  const [value, setValue] = useState(currentLocale);
  useEffect(() => {
    const channel = addons.getChannel();
    const onChange = ({ userGlobals }: { userGlobals?: Record<string, unknown> }) =>
      setValue(userGlobals?.['locale'] === 'ru' ? 'ru' : 'en');
    channel.on(GLOBALS_UPDATED, onChange);
    return () => channel.off(GLOBALS_UPDATED, onChange);
  }, []);
  return value;
}

/** Shows `children` only when the docs language is English. Put prose (not code) inside. */
export function En({ children }: { children?: ReactNode }) {
  return useDocsLocale() === 'en' ? <>{children}</> : null;
}

/** Shows `children` only when the docs language is Russian. */
export function Ru({ children }: { children?: ReactNode }) {
  return useDocsLocale() === 'ru' ? <>{children}</> : null;
}
