import { TableSkeleton, type SkeletonTableLayout } from './TableSkeleton.tsx';
import { DelayedLoader } from './DelayedLoader.tsx';

export function ContentSkeleton({
  rows = 3,
  table,
  label = 'Loading content',
}: {
  rows?: number;
  table?: SkeletonTableLayout;
  label?: string;
}): React.JSX.Element {
  return (
    <DelayedLoader>
      <div
        role="status"
        aria-label={label}
        aria-busy="true"
        className="my-3 space-y-3 animate-pulse motion-reduce:animate-none"
      >
        <span className="sr-only">{label}</span>
        <div aria-hidden="true" className="space-y-3">
          {table ? (
            <TableSkeleton layout={table} rows={rows} />
          ) : (
            Array.from({ length: rows }, (_, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
              >
                <div className="h-4 w-2/5 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="mt-3 h-3 w-3/5 rounded bg-slate-200 dark:bg-slate-700" />
              </div>
            ))
          )}
        </div>
      </div>
    </DelayedLoader>
  );
}
