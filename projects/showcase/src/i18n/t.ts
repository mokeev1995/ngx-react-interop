import { locale } from './locale';
import { messages, type MessageKey } from './messages';

/**
 * Translates a message for the current language. `{name}` placeholders are replaced from `params`.
 * Reads the `locale` signal, so use it in templates, `computed()` or React render functions that
 * are re-evaluated on change.
 */
export function t(key: MessageKey, params: Readonly<Record<string, string | number>> = {}): string {
  return messages[locale()][key].replace(/\{(\w+)\}/g, (_, name: string) =>
    String(params[name] ?? `{${name}}`),
  );
}
