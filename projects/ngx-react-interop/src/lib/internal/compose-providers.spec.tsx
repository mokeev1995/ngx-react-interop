import { render, screen } from '@testing-library/react';
import { createContext, use, type ReactNode } from 'react';
import { composeProviders } from './compose-providers';

const Outer = createContext('none');
const Inner = createContext('none');

function OuterProvider({ value, children }: { value: string; children?: ReactNode }) {
  return <Outer value={`${value}`}>{children}</Outer>;
}
function InnerProvider({ suffix, children }: { suffix: string; children?: ReactNode }) {
  // Reads the outer context: proves the first provider is the outermost one.
  return <Inner value={`${use(Outer)}+${suffix}`}>{children}</Inner>;
}
function Probe() {
  return <span>{`${use(Outer)}|${use(Inner)}`}</span>;
}

describe('composeProviders', () => {
  it('returns children unchanged when there are no providers', () => {
    const child = <Probe />;
    expect(composeProviders([], child)).toBe(child);
  });

  it('nests providers in declaration order (first is outermost) and passes props', () => {
    render(
      composeProviders(
        [
          { component: OuterProvider, props: { value: 'theme' } },
          { component: InnerProvider, props: { suffix: 'query' } },
        ],
        <Probe />,
      ),
    );
    expect(screen.getByText('theme|theme+query')).toBeTruthy();
  });
});
