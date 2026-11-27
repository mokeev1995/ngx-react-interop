import type { ɵServerRenderState as ServerRenderState } from 'ngx-react-interop/react';
import { stitchServerMarkup } from './stitch-server-markup';

function state(partial: Partial<ServerRenderState> = {}): ServerRenderState {
  return {
    containers: new Map(),
    contents: new Map(),
    views: new Map(),
    flushMounts: () => undefined,
    document,
    ...partial,
  };
}
function div(html = ''): HTMLElement {
  const el = document.createElement('div');
  el.innerHTML = html;
  return el;
}
function host(ssr = true): HTMLElement {
  const el = document.createElement('div');
  if (ssr) el.setAttribute('data-nri-ssr', '');
  return el;
}

describe('stitchServerMarkup', () => {
  afterEach(() => document.head.querySelectorAll('[data-test]').forEach((n) => n.remove()));

  it('prepends parked content inside the span and moves marker content into hosts', () => {
    const parking = document.createDocumentFragment();
    parking.appendChild(document.createTextNode('angular|'));
    const target = host();
    const scratch = div(
      '<nri-ssr-portal data-nri-key="k"><span data-nri-content-id="c1">react</span></nri-ssr-portal>',
    );
    stitchServerMarkup(
      scratch,
      state({ contents: new Map([['c1', parking]]), containers: new Map([['k', target]]) }),
      document,
    );
    expect(target.innerHTML).toBe('<span data-nri-content-id="c1">angular|react</span>');
    expect(scratch.innerHTML).toBe('');
  });

  it('fills Angular view positions (step 2)', () => {
    const view = document.createElement('div');
    view.appendChild(document.createTextNode('view'));
    const target = host();
    const scratch = div(
      '<nri-ssr-portal data-nri-key="k"><span data-nri-view-id="v1"></span></nri-ssr-portal>',
    );
    stitchServerMarkup(
      scratch,
      state({ views: new Map([['v1', view]]), containers: new Map([['k', target]]) }),
      document,
    );
    expect(target.innerHTML).toBe('<span data-nri-view-id="v1">view</span>');
  });

  it('handles nested markers deepest first', () => {
    const outer = host();
    const inner = host();
    const parking = document.createDocumentFragment();
    parking.appendChild(inner);
    const scratch = div(
      '<nri-ssr-portal data-nri-key="outer"><span data-nri-content-id="c"><nri-ssr-portal data-nri-key="inner"><b>in</b></nri-ssr-portal></span></nri-ssr-portal>',
    );
    stitchServerMarkup(
      scratch,
      state({
        contents: new Map([['c', parking]]),
        containers: new Map([
          ['outer', outer],
          ['inner', inner],
        ]),
      }),
      document,
    );
    expect(outer.innerHTML).toContain('<div data-nri-ssr=""><b>in</b></div>');
    expect(scratch.querySelector('nri-ssr-portal')).toBeNull();
  });

  it('dissolves scope markers and drops their DOM; keeps nested bridge content', () => {
    const bridge = host();
    const scope = host(false);
    const scratch = div(
      '<nri-ssr-portal data-nri-key="scope"><div id="provider-dom"></div><nri-ssr-portal data-nri-key="b"><u>x</u></nri-ssr-portal></nri-ssr-portal>',
    );
    stitchServerMarkup(
      scratch,
      state({
        containers: new Map([
          ['scope', scope],
          ['b', bridge],
        ]),
      }),
      document,
    );
    expect(bridge.innerHTML).toBe('<u>x</u>');
    expect(scratch.innerHTML).toBe('');
    expect(scope.innerHTML).toBe('');
  });

  it('hoists style/link once and drops the rest', () => {
    const existing = document.createElement('style');
    existing.setAttribute('data-emotion', 'css a');
    existing.setAttribute('data-test', '');
    existing.textContent = '.a{}';
    document.head.appendChild(existing);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const scratch = div(
      '<style data-emotion="css a" data-test>.a{}</style><style data-emotion="css b" data-test>.b{}</style><title>t</title><p>x</p>',
    );
    stitchServerMarkup(scratch, state(), document);
    expect(document.head.querySelectorAll('style[data-emotion="css a"]').length).toBe(1);
    expect(document.head.querySelectorAll('style[data-emotion="css b"]').length).toBe(1);
    expect(scratch.innerHTML).toBe('');
    warn.mockRestore();
  });

  it('drops a marker without a host and warns in dev mode', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const scratch = div('<nri-ssr-portal data-nri-key="missing"><b>x</b></nri-ssr-portal>');
    expect(() => stitchServerMarkup(scratch, state(), document)).not.toThrow();
    expect(scratch.innerHTML).toBe('');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('missing'));
    warn.mockRestore();
  });
});
