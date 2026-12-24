import { DelayedLoader } from './DelayedLoader.tsx';
import { DebateTable, ListTable, tableColumns } from '../ballots/components/ui/ListTable.tsx';

export type SkeletonTableLayout = keyof typeof tableColumns | 'manage';

function PlaceholderRows({
  layout,
  rows = 3,
  label,
}: {
  layout: SkeletonTableLayout;
  rows?: number;
  label?: string;
}): React.JSX.Element {
  const columns: { label: string; className?: string }[] =
    layout === 'manage'
      ? [...tableColumns.debates, { label: 'Actions', className: 'w-10 sm:w-20 max-sm:text-[0px]' }]
      : tableColumns[layout];
  return (
    <>
      {Array.from({ length: rows }, (_, index) => (
        <tr
          key={index}
          role={label ? 'status' : undefined}
          aria-label={label}
          aria-busy={label ? true : undefined}
          className="animate-pulse motion-reduce:animate-none"
        >
          {columns.map((column, columnIndex) => (
            <td key={column.label} className={column.className}>
              {label && columnIndex === 0 && <span className="sr-only">{label}</span>}
              <div aria-hidden="true" className="flex min-h-11 flex-col justify-center gap-2">
                <div
                  className={
                    column.label === 'Actions'
                      ? 'h-5 w-2 rounded bg-slate-200 dark:bg-slate-700'
                      : 'h-3 w-3/4 rounded bg-slate-200 dark:bg-slate-700'
                  }
                />
                {columnIndex === 0 && (
                  <div className="h-3 w-1/2 rounded bg-slate-200 dark:bg-slate-700" />
                )}
                {columnIndex === 0 && layout !== 'feedback' && (
                  <div className="h-3 w-2/3 rounded bg-slate-200 dark:bg-slate-700 sm:hidden" />
                )}
              </div>
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function PendingTableRow({
  layout,
  label = 'Loading more',
}: {
  layout: SkeletonTableLayout;
  label?: string;
}): React.JSX.Element {
  return (
    <DelayedLoader>
      <PlaceholderRows layout={layout} rows={1} label={label} />
    </DelayedLoader>
  );
}

export function TableSkeleton({
  layout,
  rows = 3,
}: {
  layout: SkeletonTableLayout;
  rows?: number;
}): React.JSX.Element {
  const columns = layout === 'manage' ? tableColumns.debates : tableColumns[layout];
  const body = <PlaceholderRows layout={layout} rows={rows} />;
  return layout === 'manage' || layout === 'debates' ? (
    <DebateTable actions={layout === 'manage'}>{body}</DebateTable>
  ) : (
    <ListTable label="Loading rows" columns={columns} className="sm:table-fixed">
      {body}
    </ListTable>
  );
}
