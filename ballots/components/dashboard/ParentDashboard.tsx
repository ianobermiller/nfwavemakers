import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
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
    <div {...stylex.props(styles.sectionHeader)}>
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

        <details {...stylex.props(styles.helpDisclosure)}>
          <summary {...stylex.props(styles.helpSummary)}>Can’t find your debate?</summary>
          <div {...stylex.props(styles.helpContent)}>
            <p {...stylex.props(styles.helpMessage)}>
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
        <Muted xstyle={styles.historyDescription}>Debate ballots you’ve submitted.</Muted>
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

const styles = stylex.create({
  sectionHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 6)',
  },
  helpDisclosure: {
    marginTop: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textMuted,
  },
  helpSummary: {
    cursor: 'pointer',
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
  },
  helpContent: {
    marginTop: 'calc(var(--spacing) * 2)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 'calc(var(--spacing) * 3)',
    borderTopRightRadius: 'var(--radius-lg)',
    borderBottomRightRadius: 'var(--radius-lg)',
    borderLeftStyle: 'solid',
    borderLeftWidth: '2px',
    borderColor: colors.infoAccent,
    backgroundColor: colors.pageBackground,
    padding: 'calc(var(--spacing) * 4)',
  },
  helpMessage: {
    fontWeight: 'var(--font-weight-medium)',
    color: colors.textLabel,
  },
  historyDescription: {
    marginBottom: 'calc(var(--spacing) * 3)',
  },
});
