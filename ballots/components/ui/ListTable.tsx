import { Children, type ReactNode } from 'react';

export const tableColumns = {
  debates: [
    { label: 'Debate', className: 'sm:w-[48%]' },
    { label: 'Date / Room', className: 'hidden sm:table-cell sm:w-[20%]' },
    { label: 'Judges', className: 'hidden sm:table-cell' },
  ],
  speech: [
    { label: 'Student / Speech', className: 'sm:w-[48%]' },
    { label: 'Date', className: 'hidden sm:table-cell sm:w-[20%]' },
    { label: 'Judge', className: 'hidden sm:table-cell' },
  ],
  ballots: [
    { label: 'Speakers / Debate', className: 'sm:w-[44%]' },
    { label: 'Date / Room', className: 'hidden sm:table-cell sm:w-[20%]' },
    { label: 'Judge', className: 'hidden sm:table-cell' },
    { label: 'Actions', className: 'w-16 max-sm:text-[0px] sm:w-20' },
  ],
  users: [
    { label: 'Name / Email' },
    { label: 'Type / Status' },
    { label: 'Created' },
    { label: 'Actions', className: 'w-28 sm:w-40 max-sm:text-[0px]' },
  ],
  feedback: [{ label: 'Date / Room' }, { label: 'Judges' }],
} satisfies Record<string, { label: string; className?: string }[]>;

export function ListTable({
  label,
  columns,
  children,
  className = '',
}: {
  label: string;
  columns: { label: string; className?: string }[];
  children: ReactNode;
  className?: string;
}): React.JSX.Element {
  if (Children.toArray(children).length === 0) return <></>;
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <table
        aria-label={label}
        className={`list-table w-full text-left text-sm text-slate-700 dark:text-slate-200 ${className}`}
      >
        <thead className="bg-slate-50 text-xs text-slate-500 dark:bg-slate-900/50 dark:text-slate-400">
          <tr>
            {columns.map((column) => (
              <th key={column.label} scope="col" className={column.className}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-slate-700">{children}</tbody>
      </table>
    </div>
  );
}

export function DebateTable({
  children,
  actions = true,
}: {
  children: ReactNode;
  actions?: boolean;
}): React.JSX.Element {
  return (
    <ListTable
      label="Debates and ballots"
      className="sm:table-fixed"
      columns={[
        ...tableColumns.debates,
        ...(actions ? [{ label: 'Actions', className: 'w-10 sm:w-20 max-sm:text-[0px]' }] : []),
      ]}
    >
      {children}
    </ListTable>
  );
}
