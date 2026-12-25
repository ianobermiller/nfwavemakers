import { PendingTableRow } from '@/TableSkeleton.tsx';
import { DebateTable } from '../ui/ListTable.tsx';
import { useOpenAssignedDebates } from '../../hooks/data.ts';
import { useSubmittedHistory } from '../../hooks/useDashboardHistory.ts';
import { HistoryControls } from './HistoryControls.tsx';
import { navigate } from '@/hooks/useHashRoute.ts';
import { DebateRow, SubmittedBallotRow } from '../DebateRow.tsx';
import { Button } from '../ui/Button.tsx';
import { Muted } from '../ui/Muted.tsx';
import { Heading } from '../ui/Heading.tsx';

export function ParentDashboard(): React.JSX.Element {
  const debatesLive = useOpenAssignedDebates();
  const history = useSubmittedHistory();
  const openDebates = debatesLive.read();
  const submittedBallots = history.state.status === 'ready' ? history.state.data.items : [];

  return (
    <div className="flex flex-col gap-6">
      <section>
        <Heading>Upcoming Debates</Heading>
        <DebateTable actions={false}>
          {openDebates.map((d) => (
            <DebateRow
              key={d.id}
              id={`assigned-debate-${d.id}`}
              debateId={d.id}
              debate={d}
              onClick={() => navigate(`judge/${d.id}`)}
            />
          ))}
        </DebateTable>
        {openDebates.length === 0 && (
          <Muted>No debates assigned. A club admin will assign you when a round is ready.</Muted>
        )}

        <details className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          <summary className="cursor-pointer py-2">Can’t find your debate?</summary>
          <div className="mt-2 flex flex-col items-start gap-3 rounded-r-lg border-l-2 border-sky-500 bg-slate-50 p-4 dark:border-sky-400 dark:bg-slate-900">
            <p className="font-medium text-slate-700 dark:text-slate-200">
              Ask a club admin to create the debate or assign you as a judge first.
            </p>
            <p>
              As a last resort, if an admin can’t help in time, you can add a debate ballot without
              a scheduled debate. Check your assigned debates above to avoid submitting twice.
            </p>
            <Button variant="link" onClick={() => navigate('judge/new')}>
              Add debate ballot without a scheduled debate
            </Button>
          </div>
        </details>
      </section>

      <section aria-label="Submitted debate ballot history">
        <Heading>Debate Ballots</Heading>
        <Muted className="mb-3">Debate ballots you’ve submitted.</Muted>
        {history.state.status === 'ready' &&
          submittedBallots.length === 0 &&
          !history.state.data.hasMore && <Muted>No submitted debate ballots yet.</Muted>}
        <DebateTable actions={false}>
          {submittedBallots.map((ballot) => (
            <SubmittedBallotRow
              key={ballot.id}
              ballot={ballot}
              onClick={() => navigate(`ballot/${ballot.id}`)}
            />
          ))}
          {history.isLoadingMore && <PendingTableRow layout="debates" />}
        </DebateTable>
        <HistoryControls query={history} />
      </section>
    </div>
  );
}
