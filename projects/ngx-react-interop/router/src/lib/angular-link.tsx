import type { AnchorHTMLAttributes, MouseEvent, Ref } from 'react';
import { useAngularNavigate } from './hooks';
import { useInject } from 'ngx-react-interop/react';
import { AngularLocationSource } from './angular-location-source';

/** Props of {@link AngularLink}. */
export interface AngularLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** App URL to navigate to, e.g. `/catalog/42?tab=a`. */
  to: string;
  /** Replace the current history entry. */
  replace?: boolean;
  /** History state stored with the entry. */
  state?: Record<string, unknown>;
  ref?: Ref<HTMLAnchorElement>;
}

/**
 * An `<a href>` that navigates through the Angular router. Plain left-clicks are intercepted;
 * modified clicks (Ctrl/Cmd/Shift/Alt, middle button), `target` other than `_self` and clicks
 * already handled by `onClick` keep the browser's behavior (open in a new tab, etc.).
 *
 * Works as MUI's `component` or a router `LinkComponent`:
 * `<Button component={AngularLink} to="/home">`.
 */
export function AngularLink({
  to,
  replace,
  state,
  onClick,
  target,
  ref,
  ...rest
}: AngularLinkProps) {
  const navigate = useAngularNavigate();
  const href = useInject(AngularLocationSource).createHref(to);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      modified ||
      (target && target !== '_self')
    ) {
      return;
    }
    event.preventDefault();
    void navigate(to, { replace, state });
  };

  return <a {...rest} ref={ref} href={href} target={target} onClick={handleClick} />;
}
