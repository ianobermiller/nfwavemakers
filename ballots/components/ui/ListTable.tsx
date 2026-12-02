import { Children, type ReactNode } from 'react';

export function ListTable({
  label,
  columns,
  children,
}: {
  label: string;
  columns: { label: string; className?: string }[];
  children: ReactNode;
}): React.JSX.Element {
  if (Children.count(children) === 0) return <></>;
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800">
      <table
        aria-label={label}
        className="list-table w-full text-left text-sm text-slate-700 dark:text-slate-200"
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
  status = true,
  actions = true,
}: {
  children: ReactNode;
  status?: boolean;
  actions?: boolean;
}): React.JSX.Element {
  return (
    <ListTable
      label="Debates and ballots"
      columns={[
        { label: 'Debate' },
        { label: 'Date / Room', className: 'hidden sm:table-cell' },
        { label: 'Judges', className: 'hidden md:table-cell' },
        ...(status ? [{ label: 'Status' }] : []),
        ...(actions ? [{ label: 'Actions', className: 'w-10 max-sm:text-[0px]' }] : []),
      ]}
    >
      {children}
    </ListTable>
  );
}
