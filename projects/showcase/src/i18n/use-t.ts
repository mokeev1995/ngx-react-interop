import { useSignal } from 'ngx-react-interop/react';
import { locale } from './locale';
import { t } from './t';

/** `t` for React components: re-renders them when the language changes. */
export function useT(): typeof t {
  useSignal(locale);
  return t;
}
