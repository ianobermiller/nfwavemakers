import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
import { Children, type ReactNode, type HTMLAttributes, type TdHTMLAttributes } from 'react';

export const tableColumns = {
  debates: [
    {
      label: 'Debate',
      get xstyle() {
        return styles.primaryColumn;
      },
    },
    {
      label: 'Date / Room',
      get xstyle() {
        return styles.dateColumn;
      },
    },
    {
      label: 'Judges',
      get xstyle() {
        return styles.judgesColumn;
      },
    },
  ],
  speech: [
    {
      label: 'Student / Speech',
      get xstyle() {
        return styles.primaryColumn;
      },
    },
    {
      label: 'Date',
      get xstyle() {
        return styles.dateColumn;
      },
    },
    {
      label: 'Judge',
      get xstyle() {
        return styles.judgesColumn;
      },
    },
  ],
  ballots: [
    {
      label: 'Speakers / Debate',
      get xstyle() {
        return styles.ballotColumn;
      },
    },
    {
      label: 'Date / Room',
      get xstyle() {
        return styles.dateColumn;
      },
    },
    {
      label: 'Judge',
      get xstyle() {
        return styles.judgesColumn;
      },
    },
    {
      label: 'Actions',
      get xstyle() {
        return styles.actionsColumn;
      },
    },
  ],
  users: [
    {
      label: 'Name / Email',
    },
    {
      label: 'Type / Status',
    },
    {
      label: 'Created',
    },
    {
      label: 'Actions',
      get xstyle() {
        return styles.userActionsColumn;
      },
    },
  ],
  feedback: [
    {
      label: 'Date / Room',
    },
    {
      label: 'Judges',
    },
  ],
} satisfies Record<
  string,
  {
    label: string;
    xstyle?: stylex.StyleXStyles;
  }[]
>;
export function ListTable({
  label,
  columns,
  children,
  xstyle = null,
}: {
  label: string;
  columns: {
    label: string;
    xstyle?: stylex.StyleXStyles;
  }[];
  children: ReactNode;
  xstyle?: stylex.StyleXStyles;
}): React.JSX.Element {
  if (Children.toArray(children).length === 0) return <></>;
  return (
    <div {...stylex.props(styles.scrollContainer)}>
      <table aria-label={label} {...stylex.props(styles.table, xstyle)} data-list-table="">
        <thead {...stylex.props(styles.head)}>
          <tr>
            {columns.map((column) => (
              <th
                key={column.label}
                scope="col"
                {...stylex.props(styles.cellPadding, styles.columnHeading, column.xstyle)}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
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
      xstyle={styles.debateTable}
      columns={[
        ...tableColumns.debates,
        ...(actions
          ? [
              {
                label: 'Actions',
                xstyle: styles.debateActionsColumn,
              },
            ]
          : []),
      ]}
    >
      {children}
    </ListTable>
  );
}

export function ListTableRow({
  xstyle,
  style,
  ...rest
}: Omit<HTMLAttributes<HTMLTableRowElement>, 'className'> & {
  xstyle?: stylex.StyleXStyles;
}): React.JSX.Element {
  const compiled = stylex.props(styles.row, xstyle);
  return <tr {...rest} {...compiled} style={{ ...compiled.style, ...style }} />;
}
export function ListTableCell({
  xstyle,
  style,
  ...rest
}: Omit<TdHTMLAttributes<HTMLTableCellElement>, 'className'> & {
  xstyle?: stylex.StyleXStyles;
}): React.JSX.Element {
  const compiled = stylex.props(styles.cellPadding, styles.cell, xstyle);
  return <td {...rest} {...compiled} style={{ ...compiled.style, ...style }} />;
}
const styles = stylex.create({
  row: {
    borderBottomStyle: 'solid',
    borderBottomWidth: { default: 1, ':last-child': 0 },
    borderColor: colors.border,
  },
  cellPadding: {
    paddingBlock: { default: '0.875rem', '@media (max-width: 639px)': '0.75rem' },
    paddingInline: { default: '1rem', '@media (max-width: 639px)': '0.625rem' },
    verticalAlign: 'top',
  },
  cell: { overflowWrap: 'anywhere' },
  columnHeading: { fontWeight: 600 },
  primaryColumn: {
    width: {
      default: null,
      '@media (width >= 40rem)': '48%',
    },
  },
  dateColumn: {
    display: {
      default: 'none',
      '@media (width >= 40rem)': 'table-cell',
    },
    width: {
      default: null,
      '@media (width >= 40rem)': '20%',
    },
  },
  judgesColumn: {
    display: {
      default: 'none',
      '@media (width >= 40rem)': 'table-cell',
    },
  },
  ballotColumn: {
    width: {
      default: null,
      '@media (width >= 40rem)': '44%',
    },
  },
  actionsColumn: {
    width: {
      default: 'calc(var(--spacing) * 16)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 20)',
    },
    fontSize: {
      default: null,
      '@media (width < 40rem)': '0px',
    },
  },
  userActionsColumn: {
    width: {
      default: 'calc(var(--spacing) * 28)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 40)',
    },
    fontSize: {
      default: null,
      '@media (width < 40rem)': '0px',
    },
  },
  scrollContainer: {
    overflow: 'hidden',
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  table: {
    width: '100%',
    textAlign: 'left',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textLabel,
  },
  head: {
    backgroundColor: colors.surfaceFaint,
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    color: colors.textMuted,
  },
  debateTable: {
    tableLayout: {
      default: null,
      '@media (width >= 40rem)': 'fixed',
    },
  },
  debateActionsColumn: {
    width: {
      default: 'calc(var(--spacing) * 10)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 20)',
    },
    fontSize: {
      default: null,
      '@media (width < 40rem)': '0px',
    },
  },
});
