import { PortalRegistry } from './portal-registry';

describe('PortalRegistry', () => {
  it('starts empty', () => {
    expect(new PortalRegistry<string>().getSnapshot()).toEqual([]);
  });

  it('adds entries in insertion order and notifies subscribers', () => {
    const registry = new PortalRegistry<string>();
    const listener = vi.fn();
    registry.subscribe(listener);

    registry.add('a');
    registry.add('b');

    expect(registry.getSnapshot()).toEqual(['a', 'b']);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('removes an entry through the returned disposer, only once', () => {
    const registry = new PortalRegistry<string>();
    const listener = vi.fn();
    const removeA = registry.add('a');
    registry.add('b');
    registry.subscribe(listener);

    removeA();
    removeA();

    expect(registry.getSnapshot()).toEqual(['b']);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('removes the right entry when equal values are registered twice', () => {
    const registry = new PortalRegistry<string>();
    registry.add('same');
    const removeSecond = registry.add('same');
    registry.add('other');

    removeSecond();

    expect(registry.getSnapshot()).toEqual(['same', 'other']);
  });

  it('keeps the snapshot reference stable until the entries change', () => {
    const registry = new PortalRegistry<string>();
    registry.add('a');
    const first = registry.getSnapshot();

    expect(registry.getSnapshot()).toBe(first);
    registry.add('b');
    expect(registry.getSnapshot()).not.toBe(first);
  });

  it('stops notifying after unsubscribe', () => {
    const registry = new PortalRegistry<string>();
    const listener = vi.fn();
    const unsubscribe = registry.subscribe(listener);

    unsubscribe();
    registry.add('a');

    expect(listener).not.toHaveBeenCalled();
  });
});
