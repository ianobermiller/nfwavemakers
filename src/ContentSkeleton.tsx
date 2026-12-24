import * as stylex from '@stylexjs/stylex';
import { colors } from './colors.stylex.ts';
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
        {...stylex.props(styles.loadingRegion)}
      >
        <span {...stylex.props(styles.screenReaderOnly)}>{label}</span>
        <div aria-hidden="true">
          {table ? (
            <TableSkeleton layout={table} rows={rows} />
          ) : (
            Array.from(
              {
                length: rows,
              },
              (_, index) => (
                <div key={index} {...stylex.props(styles.placeholderCard)}>
                  <div {...stylex.props(styles.titlePlaceholder)} />
                  <div {...stylex.props(styles.bodyPlaceholder)} />
                </div>
              ),
            )
          )}
        </div>
      </div>
    </DelayedLoader>
  );
}

const styles = stylex.create({
  loadingRegion: {
    marginTop: 'calc(var(--spacing) * 3)',
    marginBottom: 'calc(var(--spacing) * 3)',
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
  placeholderCard: {
    marginTop: { default: null, ':not(:last-child)': 0 },
    marginBottom: { default: null, ':not(:last-child)': 'calc(var(--spacing) * 3)' },
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: colors.border,
    padding: 'calc(var(--spacing) * 4)',
  },
  titlePlaceholder: {
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(2 / 5 * 100%)',
    borderRadius: '0.25rem',
    backgroundColor: colors.border,
  },
  bodyPlaceholder: {
    marginTop: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(3 / 5 * 100%)',
    borderRadius: '0.25rem',
    backgroundColor: colors.border,
  },
});
