/**
 * A minimal external store of entries (portals) rendered by a scope outlet.
 *
 * Framework-agnostic on purpose: the React side reads it via `useSyncExternalStore`
 * (`subscribe` + `getSnapshot`), the Angular side only adds/removes entries.
 * The snapshot is immutable and its reference changes only when the entries change.
 */
export class PortalRegistry<T> {
  private records: readonly { readonly value: T }[] = [];
  private snapshot: readonly T[] = [];
  private readonly listeners = new Set<() => void>();

  /** Adds an entry and returns a disposer that removes exactly this entry (idempotent). */
  add(value: T): () => void {
    const record = { value };
    this.update([...this.records, record]);
    return () => {
      if (this.records.includes(record)) {
        this.update(this.records.filter((r) => r !== record));
      }
    };
  }

  /** Subscribes to changes; returns an unsubscribe function. */
  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Current entries; the same reference is returned until the entries change. */
  readonly getSnapshot = (): readonly T[] => this.snapshot;

  private update(records: readonly { readonly value: T }[]): void {
    this.records = records;
    this.snapshot = records.map((r) => r.value);
    this.listeners.forEach((listener) => listener());
  }
}
