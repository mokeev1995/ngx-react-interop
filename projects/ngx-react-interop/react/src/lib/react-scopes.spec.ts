import { TestBed } from '@angular/core/testing';
import { PortalRegistry } from './portal-registry';
import { ReactScopes } from './react-scopes';
import type { PortalEntry } from './scope-outlet';

function tree() {
  const outer = document.createElement('section');
  const middle = document.createElement('div');
  const inner = document.createElement('span');
  outer.append(middle);
  middle.append(inner);
  return { outer, middle, inner };
}

describe('ReactScopes', () => {
  const registry = () => new PortalRegistry<PortalEntry>();

  it('finds the registry of the closest registered ancestor', () => {
    const scopes = TestBed.inject(ReactScopes);
    const { outer, middle, inner } = tree();
    const outerScope = registry();
    const middleScope = registry();
    scopes.register(outer, outerScope);
    scopes.register(middle, middleScope);

    expect(scopes.closest(inner)).toBe(middleScope);
    expect(scopes.closest(middle)).toBe(outerScope);
  });

  it('does not return the scope of the node itself', () => {
    const scopes = TestBed.inject(ReactScopes);
    const { outer } = tree();
    scopes.register(outer, registry());
    expect(scopes.closest(outer)).toBeNull();
  });

  it('returns null without a registered ancestor', () => {
    expect(TestBed.inject(ReactScopes).closest(tree().inner)).toBeNull();
  });

  it('stops using a scope after it is unregistered', () => {
    const scopes = TestBed.inject(ReactScopes);
    const { outer, inner } = tree();
    const unregister = scopes.register(outer, registry());

    unregister();

    expect(scopes.closest(inner)).toBeNull();
  });

  it('walks through comment and text nodes', () => {
    const scopes = TestBed.inject(ReactScopes);
    const { outer } = tree();
    const scope = registry();
    scopes.register(outer, scope);
    const comment = document.createComment('anchor');
    outer.append(comment);

    expect(scopes.closest(comment)).toBe(scope);
  });

  it('keeps a newer registration when an older one is removed', () => {
    const scopes = TestBed.inject(ReactScopes);
    const { outer, inner } = tree();
    const removeOld = scopes.register(outer, registry());
    const newer = registry();
    scopes.register(outer, newer);

    removeOld();

    expect(scopes.closest(inner)).toBe(newer);
  });
});
