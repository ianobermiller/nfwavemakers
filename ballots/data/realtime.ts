import type { RecordSubscription } from 'pocketbase';
import { pb } from './pocketbase.ts';

const pending = new Map<string, Promise<void>>();

function enqueue<T>(collection: string, operation: () => Promise<T>): Promise<T> {
  const result = (pending.get(collection) ?? Promise.resolve()).then(operation);
  pending.set(
    collection,
    result.then(
      () => {},
      () => {},
    ),
  );
  return result;
}

// The SDK can lose a listener when the last unsubscribe and the next subscribe
// share a microtask. Finish each topic's teardown before setting up its next listener.
export async function subscribeRecords(
  collection: string,
  listener: (event: RecordSubscription) => void,
): Promise<() => Promise<void>> {
  const stop = await enqueue(collection, () => pb.collection(collection).subscribe('*', listener));
  return () => enqueue(collection, stop);
}
