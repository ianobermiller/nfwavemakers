import { useOpenAssignedDebates } from '../../hooks/data.ts';
import { useSubmittedHistory } from '../../hooks/useDashboardHistory.ts';
import { HistoryControls } from './HistoryControls.tsx';
import { navigate } from '@/hooks/useHashRoute.ts';
import { DebateCard, SubmittedBallotCard } from '../DebateCard.tsx';
import { Button } from '../ui/Button.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';
import { Muted } from '../ui/Muted.tsx';
import { Heading } from '../ui/Heading.tsx';

export function ParentDashboard(): React.JSX.Element {
  const debatesLive = useOpenAssignedDebates();
  const history = useSubmittedHistory();
  const openDebates = debatesLive.read();
  const submittedBallots = history.state.status === 'ready' ? history.state.data.items : [];
  const hasOpenAssigned = openDebates.length > 0;

  return (
    <div className="flex flex-col gap-6">
      {hasOpenAssigned && (
        <section>
          <Heading>Your Debates</Heading>
          <div className="flex flex-col gap-3">
            {openDebates.map((d) => (
              <DebateCard
                key={d.id}
                id={`assigned-debate-${d.id}`}
                debateId={d.id}
                debate={d}
                onClick={() => navigate(`judge/${d.id}`)}
              />
            ))}
          </div>
        </section>
      )}

      {history.state.status === 'ready' &&
        !history.state.data.hasMore &&
        openDebates.length === 0 &&
        submittedBallots.length === 0 && (
          <EmptyState>
            No debates assigned yet. A club admin sets up each round so you can select it here.
          </EmptyState>
        )}

      <details className="border-t border-slate-200 pt-4 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        <summary className="cursor-pointer py-2">Can’t find your debate?</summary>
        <div className="mt-2 flex flex-col items-start gap-3">
          <p>Ask a club admin to create the debate or assign you as a judge first.</p>
          <p>
            As a last resort, if an admin can’t help in time, you can add a debate ballot without a
            scheduled debate. Check your assigned debates above to avoid submitting twice.
          </p>
          <Button variant="link" onClick={() => navigate('judge/new')}>
            Add debate ballot without a scheduled debate
          </Button>
        </div>
      </details>

      <section aria-label="Submitted debate ballot history">
        <Heading>Debate Ballots</Heading>
        <Muted className="mb-3">Debate ballots you’ve submitted.</Muted>
        <div className="flex flex-col gap-3">
          {submittedBallots.map((ballot) => (
            <SubmittedBallotCard
              key={ballot.id}
              ballot={ballot}
              onClick={() => navigate(`ballot/${ballot.id}`)}
            />
          ))}
        </div>
        <HistoryControls query={history} />
      </section>
    </div>
  );
}
