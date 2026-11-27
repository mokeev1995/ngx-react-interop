import { act, render } from '@testing-library/react';
import { type ReactNode } from 'react';
import { PortalRegistry } from './portal-registry';
import { ScopeOutlet, type PortalEntry } from './scope-outlet';

function Boom(): ReactNode {
  throw new Error('boom');
}

describe('ScopeOutlet', () => {
  let errorSpy: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });
  afterEach(() => errorSpy.mockRestore());

  it('renders an entry with a container as a portal into that container', () => {
    const registry = new PortalRegistry<PortalEntry>();
    const container = document.createElement('div');
    document.body.append(container);
    const view = render(<ScopeOutlet registry={registry} />);

    act(() => void registry.add({ key: 'a', node: <b>portal</b>, container }));

    expect(container.innerHTML).toBe('<b>portal</b>');
    expect(view.container.innerHTML).toBe('');
    container.remove();
  });

  it('renders an entry without a container in place', () => {
    const registry = new PortalRegistry<PortalEntry>();
    const view = render(<ScopeOutlet registry={registry} />);

    act(() => void registry.add({ key: 'a', node: <i>inline</i> }));

    expect(view.container.innerHTML).toBe('<i>inline</i>');
  });

  it('removes the portal content when the entry is disposed', () => {
    const registry = new PortalRegistry<PortalEntry>();
    const container = document.createElement('div');
    const view = render(<ScopeOutlet registry={registry} />);
    let dispose: () => void = () => undefined;
    act(() => {
      dispose = registry.add({ key: 'a', node: <b>x</b>, container });
    });
    expect(container.innerHTML).toBe('<b>x</b>');

    act(() => dispose());

    expect(container.innerHTML).toBe('');
    view.unmount();
  });

  it('isolates a failing entry from its neighbours', () => {
    const registry = new PortalRegistry<PortalEntry>();
    const first = document.createElement('div');
    const second = document.createElement('div');
    render(<ScopeOutlet registry={registry} />);

    act(() => {
      registry.add({ key: 'bad', node: <Boom />, container: first });
      registry.add({ key: 'good', node: <b>ok</b>, container: second });
    });

    expect(first.innerHTML).toBe('');
    expect(second.innerHTML).toBe('<b>ok</b>');
  });
});
