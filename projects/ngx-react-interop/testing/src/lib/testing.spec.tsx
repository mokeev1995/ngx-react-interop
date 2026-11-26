import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { injectReactComponent, reactProvider, withReactProviders } from 'ngx-react-interop';
import { createContext, use, useEffect } from 'react';
import { flushReact } from './flush-react';
import { provideReactInteropTesting } from './provide-react-interop-testing';

const Greeting = createContext('none');
const mounts: string[] = [];

function Hello({ name }: { name?: string }) {
  const greeting = use(Greeting);
  useEffect(() => {
    mounts.push('mount');
    return () => void mounts.push('unmount');
  }, []);
  return (
    <p>
      {greeting} {name}
    </p>
  );
}

@Component({
  selector: 'test-hello',
  template: '',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class HelloBridge {
  readonly name = input<string>();
  readonly react = injectReactComponent(Hello);
}

@Component({
  imports: [HelloBridge],
  template: '<test-hello [name]="name()" />',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class Host {
  readonly name = signal('Ann');
}

afterEach(() => {
  mounts.length = 0;
  TestBed.resetTestingModule();
});

describe('provideReactInteropTesting', () => {
  it('marks the environment as act-aware', () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = false;
    TestBed.configureTestingModule({ providers: [provideReactInteropTesting()] });
    expect((globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT).toBe(
      true,
    );
  });

  it('renders in StrictMode, so effects that are not symmetric fail in tests', async () => {
    TestBed.configureTestingModule({ providers: [provideReactInteropTesting()] });
    TestBed.createComponent(Host);
    await flushReact();
    expect(mounts).toEqual(['mount', 'unmount', 'mount']);
  });

  it('accepts the same features as provideReactInterop', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideReactInteropTesting(withReactProviders(reactProvider(Greeting, { value: 'Hi' }))),
      ],
    });
    const fixture = TestBed.createComponent(Host);
    await flushReact();
    expect((fixture.nativeElement as HTMLElement).textContent).toBe('Hi Ann');
  });
});

describe('flushReact', () => {
  it('applies signal changes to the rendered React component', async () => {
    TestBed.configureTestingModule({ providers: [provideReactInteropTesting()] });
    const fixture = TestBed.createComponent(Host);
    await flushReact();
    expect((fixture.nativeElement as HTMLElement).textContent).toBe('none Ann');

    fixture.componentInstance.name.set('Bob');
    await flushReact();
    expect((fixture.nativeElement as HTMLElement).textContent).toBe('none Bob');
  });
});
