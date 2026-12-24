import * as stylex from '@stylexjs/stylex';
import { colors } from './colors.stylex.ts';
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
  const columns: {
    label: string;
    xstyle?: stylex.StyleXStyles;
  }[] =
    layout === 'manage'
      ? [
          ...tableColumns.debates,
          {
            label: 'Actions',
            xstyle: styles.actionsColumn,
          },
        ]
      : tableColumns[layout];
  return (
    <>
      {Array.from(
        {
          length: rows,
        },
        (_, index) => (
          <tr
            key={index}
            role={label ? 'status' : undefined}
            aria-label={label}
            aria-busy={label ? true : undefined}
            {...stylex.props(styles.loadingRow)}
          >
            {columns.map((column, columnIndex) => (
              <td key={column.label} {...stylex.props(column.xstyle)}>
                {label && columnIndex === 0 && (
                  <span {...stylex.props(styles.screenReaderOnly)}>{label}</span>
                )}
                <div aria-hidden="true" {...stylex.props(styles.cellContent)}>
                  <div
                    {...stylex.props(
                      column.label === 'Actions'
                        ? styles.actionPlaceholder
                        : styles.textPlaceholder,
                    )}
                  />
                  {columnIndex === 0 && <div {...stylex.props(styles.secondaryPlaceholder)} />}
                  {columnIndex === 0 && layout !== 'feedback' && (
                    <div {...stylex.props(styles.detailPlaceholder)} />
                  )}
                </div>
              </td>
            ))}
          </tr>
        ),
      )}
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
    <ListTable label="Loading rows" columns={columns} xstyle={styles.table}>
      {body}
    </ListTable>
  );
}

const styles = stylex.create({
  actionsColumn: {
    width: {
      default: 'calc(var(--spacing) * 10)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 20)',
    },
    fontSize: {
      default: null,
      '@media (width < 40rem)': '0px',
    },
  },
  loadingRow: {
    animation: {
      default: 'var(--animate-pulse)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  screenReaderOnly: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: '0',
    margin: '-1px',
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    borderWidth: '0',
  },
  cellContent: {
    display: 'flex',
    minHeight: 'calc(var(--spacing) * 11)',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 'calc(var(--spacing) * 2)',
  },
  actionPlaceholder: {
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 2)',
    borderRadius: '0.25rem',
    backgroundColor: colors.border,
  },
  textPlaceholder: {
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(3 / 4 * 100%)',
    borderRadius: '0.25rem',
    backgroundColor: colors.border,
  },
  secondaryPlaceholder: {
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(1 / 2 * 100%)',
    borderRadius: '0.25rem',
    backgroundColor: colors.border,
  },
  detailPlaceholder: {
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(2 / 3 * 100%)',
    borderRadius: '0.25rem',
    backgroundColor: colors.border,
    display: {
      default: null,
      '@media (width >= 40rem)': 'none',
    },
  },
  table: {
    tableLayout: {
      default: null,
      '@media (width >= 40rem)': 'fixed',
    },
  },
});
