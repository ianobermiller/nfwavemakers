import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
import type { SkeletonTableLayout } from '@/TableSkeleton.tsx';
import { ContentSkeleton } from '@/ContentSkeleton.tsx';
import type { useAdminBallotQuery } from '../../hooks/useAdminBallotQuery.ts';
import type { ResultPage } from '../../data/model.ts';
import { Button } from '../ui/Button.tsx';

export function HistoryControls<T>({
  query,
  table = 'debates',
}: {
  table?: SkeletonTableLayout;
  query: ReturnType<typeof useAdminBallotQuery<ResultPage<T>>>;
}): React.JSX.Element {
  const { state } = query;
  return (
    <>
      {state.status === 'loading' && <ContentSkeleton table={table} label="Loading history" />}
      {state.status !== 'loading' && state.error && (
        <div role="alert" {...stylex.props(styles.errorPanel)}>
          <p>{state.error}</p>
          <Button variant="text" onClick={query.retry}>
            Try again
          </Button>
        </div>
      )}
      {state.status === 'ready' && state.data.hasMore && (
        <div {...stylex.props(styles.loadMoreActions)}>
          {!query.isLoadingMore && (
            <Button variant="link" onClick={query.loadMore}>
              Load more
            </Button>
          )}
        </div>
      )}
    </>
  );
}

const styles = stylex.create({
  errorPanel: {
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.error,
  },
  loadMoreActions: {
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
  },
});
