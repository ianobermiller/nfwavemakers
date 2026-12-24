import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import { DEBATE_EVENT_LABELS, positionLabel, positionsForEvent, type Position } from '../types.ts';
import { useDebateDetail } from '../hooks/data.ts';
import { formatSpeakerName, scoringTotal } from '../utils/format.ts';
import { BackLink } from './BackLink.tsx';
import { PageLayout } from '@/site/PageLayout.tsx';
import { SpeakerSeatCard } from './SpeakerSeatCard.tsx';
import { Heading } from './ui/Heading.tsx';
import { Muted } from './ui/Muted.tsx';
import { SideLabel } from './ui/SideLabel.tsx';

interface Props {
  debateId: string;
  currentUserId: string;
}

export function DebateView({ debateId, currentUserId }: Props): React.JSX.Element {
  const dataLive = useDebateDetail(debateId);
  const data = dataLive.read();
  const debate = data?.debate;
  if (!debate) {
    return (
      <PageLayout title="Debate">
        <BackLink to="dashboard" label="Dashboard" />
        <p {...stylex.props(styles.missingDebate)}>Debate not found.</p>
      </PageLayout>
    );
  }
  const affIds = debate.affTeam.map((user) => user.id);
  const negIds = debate.negTeam.map((user) => user.id);
  const isMember = affIds.includes(currentUserId) || negIds.includes(currentUserId);
  if (!isMember) {
    return (
      <PageLayout title="Debate">
        <BackLink to="dashboard" label="Dashboard" />
        <p {...stylex.props(styles.missingDebate)}>You don't have access to this debate.</p>
      </PageLayout>
    );
  }
  const ballots = data.ballots;
  const seats = positionsForEvent(debate.event);
  function seatsForSide(side: 'aff' | 'neg'): Position[] {
    return seats.filter((pos) => pos.startsWith(side));
  }
  const title = debate.date ? `Debate — ${debate.date}, Room ${debate.room}` : 'Debate';
  return (
    <PageLayout title={title}>
      <BackLink to="dashboard" label="Dashboard" />
      <h1 {...stylex.props(styles.pageTitle)}>{title}</h1>

      <div {...stylex.props(styles.metadata)}>
        <div>
          <strong>Event:</strong> {DEBATE_EVENT_LABELS[debate.event]}
        </div>
        <div>
          <strong>Date:</strong> {debate.date}
        </div>
        <div>
          <strong>Room:</strong> {debate.room}
        </div>
        {debate.caseTitle && (
          <div>
            <strong>Case:</strong> {debate.caseTitle}
          </div>
        )}
      </div>

      {ballots.length === 0 && (
        <p {...stylex.props(styles.emptyMessage)}>No submitted ballots yet.</p>
      )}

      {ballots.map((ballot) => {
        const evals = ballot.speakerEvals;
        const evalsByPos = Object.fromEntries(
          seats.map((pos) => [pos, evals.find((e) => e.position === pos)]),
        );
        return (
          <div key={ballot.id} {...stylex.props(styles.ballotCard)}>
            <Heading variant="card">Judge: {ballot.judge?.name ?? '—'}</Heading>
            <Muted as="p" size="xs" xstyle={styles.winnerSummary}>
              Winner:{' '}
              {ballot.winner === 'aff' ? 'Affirmative' : ballot.winner === 'neg' ? 'Negative' : '—'}
            </Muted>

            {ballot.reasonForDecision && (
              <p {...stylex.props(styles.decisionReason)}>{ballot.reasonForDecision}</p>
            )}

            <div {...stylex.props(styles.ballotActions)}>
              {(['aff', 'neg'] as const).map((side) => (
                <div key={side}>
                  <SideLabel side={side} as="h3">
                    {side === 'aff' ? 'Affirmative' : 'Negative'}
                  </SideLabel>
                  {seatsForSide(side).map((pos) => {
                    const ev = evalsByPos[pos];
                    const total = scoringTotal(ev ?? {});
                    const role =
                      debate.event === 'ld' ? 'Debater' : positionLabel(debate.event, pos);
                    const name = ev?.speaker?.name ? formatSpeakerName(ev.speaker.name) : undefined;
                    return (
                      <SpeakerSeatCard
                        key={pos}
                        role={role}
                        name={name}
                        rank={ev?.rank}
                        total={total}
                        scores={ev ?? {}}
                        notes={ev?.notes}
                        isYou={ev?.speaker?.id === currentUserId}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </PageLayout>
  );
}

const styles = stylex.create({
  missingDebate: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textMuted,
  },
  pageTitle: {
    marginBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-base)',
    lineHeight: 'var(--style-leading, var(--text-base--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.textDetail,
  },
  metadata: {
    marginBottom: 'calc(var(--spacing) * 6)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 1)',
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingLeft: 'calc(var(--spacing) * 4)',
    paddingRight: 'calc(var(--spacing) * 4)',
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
  },
  emptyMessage: {
    paddingTop: 'calc(var(--spacing) * 12)',
    paddingBottom: 'calc(var(--spacing) * 12)',
    textAlign: 'center',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textPlaceholder,
  },
  ballotCard: {
    marginBottom: 'calc(var(--spacing) * 5)',
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 'calc(var(--spacing) * 5)',
    '--style-shadow':
      '0 1px 3px 0 var(--style-shadow-color, rgb(0 0 0 / 0.1)), 0 1px 2px -1px var(--style-shadow-color, rgb(0 0 0 / 0.1))',
    boxShadow:
      'var(--style-inset-shadow), var(--style-inset-ring-shadow), var(--style-ring-offset-shadow), var(--style-ring-shadow), var(--style-shadow)',
  },
  winnerSummary: {
    marginBottom: 'calc(var(--spacing) * 4)',
  },
  decisionReason: {
    marginBottom: 'calc(var(--spacing) * 4)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    whiteSpace: 'pre-wrap',
    color: colors.textSecondary,
  },
  ballotActions: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'repeat(1, minmax(0, 1fr))',
      '@media (width >= 48rem)': 'repeat(2, minmax(0, 1fr))',
    },
    gap: 'calc(var(--spacing) * 3)',
  },
});
