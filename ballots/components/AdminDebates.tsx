import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import { PendingTableRow } from '@/TableSkeleton.tsx';
import { ContentSkeleton } from '@/ContentSkeleton.tsx';
import { DebateTable } from './ui/ListTable.tsx';
import { useState } from 'react';
import {
  listActiveBallotIdsForDebate,
  listAdminDebates,
  ADMIN_SUMMARY_REFRESH_PAGE_SIZE,
  hasAdminDebatesAfter,
  restoreDebate,
  softDeleteDebate,
} from '../data/api.ts';
import { useAdminBallotQuery } from '../hooks/useAdminBallotQuery.ts';
import { createCursorList } from '../lib/cursorList.ts';
import { useUndoDelete } from '../hooks/useUndoDelete.ts';
import { errorMessage } from '../data/pocketbase.ts';
import { navigate } from '@/hooks/useHashRoute.ts';
import { PageLayout } from '@/site/PageLayout.tsx';
import { AdminDebateItem, type DebateDeletePayload, UndoDebateRow } from './AdminDebateItem.tsx';
import { Button } from './ui/Button.tsx';

export function AdminDebates(): React.JSX.Element {
  const [source] = useState(() =>
    createCursorList({
      load: listAdminDebates,
      key: (row) => row.id,
      refresh: {
        pageSize: ADMIN_SUMMARY_REFRESH_PAGE_SIZE,
        hasAfter: hasAdminDebatesAfter,
      },
    }),
  );
  const query = useAdminBallotQuery(source.load, (collection, record, data) => {
    if (collection === 'debates' || collection === 'ballots') return true;
    return (
      collection === 'users' &&
      data?.items.some((debate) =>
        [...debate.affTeam, ...debate.negTeam, ...debate.judges].some(
          (user) => user.id === record.id,
        ),
      ) === true
    );
  });
  const [deleteError, setDeleteError] = useState<string | undefined>();
  const [deleting, setDeleting] = useState<string | undefined>();
  const { pendingDeletes, softDelete, undo } = useUndoDelete<DebateDeletePayload>(
    (payload) => softDeleteDebate(payload.id, payload.ballotIds),
    (payload) => {
      void restoreDebate(payload.id, payload.ballotIds).catch((error: unknown) =>
        setDeleteError(errorMessage(error, 'Couldn’t restore debate.')),
      );
    },
  );
  const debates = query.state.status === 'ready' ? query.state.data.items : [];
  async function handleDelete(id: string): Promise<void> {
    if (deleting) return;
    setDeleting(id);
    setDeleteError(undefined);
    try {
      const ballotIds = await listActiveBallotIdsForDebate(id);
      await softDelete(id, {
        id,
        ballotIds,
        ballotCount: ballotIds.length,
      });
    } catch (error: unknown) {
      setDeleteError(errorMessage(error, 'Couldn’t delete debate.'));
    } finally {
      setDeleting(undefined);
    }
  }
  const pendingList = [...pendingDeletes.values()];
  return (
    <PageLayout adminSection="admin" title="Manage Debates">
      <div {...stylex.props(styles.pageHeader)}>
        <h1 {...stylex.props(styles.pageTitle)}>Manage Debates</h1>
        <Button size="sm" xstyle={styles.newDebateButton} onClick={() => navigate('admin/new')}>
          + New
        </Button>
      </div>
      {query.state.status === 'loading' && (
        <ContentSkeleton table="manage" label="Loading debates" />
      )}
      {query.state.status !== 'loading' && query.state.error && (
        <div role="alert" {...stylex.props(styles.errorPanel)}>
          <p>{query.state.error}</p>
          <Button variant="text" onClick={query.retry}>
            Try again
          </Button>
        </div>
      )}
      {deleteError && (
        <p role="alert" {...stylex.props(styles.errorPanel)}>
          {deleteError}
        </p>
      )}
      {deleting && (
        <p role="status" {...stylex.props(styles.deletingMessage)}>
          Deleting debate…
        </p>
      )}
      {query.state.status === 'ready' &&
        debates.length === 0 &&
        !query.state.data.hasMore &&
        pendingList.length === 0 && <p {...stylex.props(styles.emptyMessage)}>No debates yet.</p>}
      <DebateTable>
        {pendingList.map((pd) => (
          <UndoDebateRow key={pd.id} payload={pd} onUndo={() => undo(pd.id)} />
        ))}
        {debates
          .filter((d) => !pendingDeletes.has(d.id))
          .map((d) => (
            <AdminDebateItem
              key={d.id}
              debateId={d.id}
              debate={d}
              onDelete={() => void handleDelete(d.id)}
            />
          ))}
        {query.isLoadingMore && <PendingTableRow layout="manage" />}
      </DebateTable>
      {query.state.status === 'ready' && query.state.data.hasMore && (
        <div {...stylex.props(styles.loadMoreActions)}>
          {!query.isLoadingMore && (
            <Button variant="link" onClick={query.loadMore}>
              Load more
            </Button>
          )}
        </div>
      )}
    </PageLayout>
  );
}

const styles = stylex.create({
  pageHeader: {
    marginBottom: 'calc(var(--spacing) * 4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'calc(var(--spacing) * 3)',
  },
  pageTitle: {
    fontSize: 'var(--text-lg)',
    lineHeight: 'var(--style-leading, var(--text-lg--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.text,
  },
  newDebateButton: {
    height: {
      default: 'calc(var(--spacing) * 11)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 9)',
    },
  },
  errorPanel: {
    marginTop: 'calc(var(--spacing) * 3)',
    marginBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.error,
  },
  deletingMessage: {
    marginTop: 'calc(var(--spacing) * 3)',
    marginBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textMuted,
  },
  emptyMessage: {
    paddingTop: 'calc(var(--spacing) * 12)',
    paddingBottom: 'calc(var(--spacing) * 12)',
    textAlign: 'center',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textPlaceholder,
  },
  loadMoreActions: {
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
  },
});
