import { cn } from 'cnfast';
import type { Debate, User, SubmittedBallotSummary } from '../data/model.ts';
import { useDebateCard } from '../hooks/data.ts';
import { DEBATE_EVENT_LABELS, type Winner } from '../types.ts';
import { formatLocalYmd } from '../lib/dates.ts';
import { compareByLastName, formatTeam } from '../utils/format.ts';
import { BallotCardDetails, BallotStatus, SpeakerAvatars } from './BallotCardDetails.tsx';
import { Card } from './ui/Card.tsx';

interface DebateCardShellProps {
  debate:
    | Pick<Debate, 'date' | 'room' | 'event' | 'caseTitle' | 'affTeam' | 'negTeam' | 'judges'>
    | undefined;
  winnerBadge: string | null;
  badge?: React.ReactNode | undefined;
  actions?: React.ReactNode | undefined;
  isExpanded?: boolean | undefined;
  onClick?: (() => void) | undefined;
  id?: string | undefined;
  ariaControls?: string | undefined;
  className?: string | undefined;
}

function DebateCardShell({
  debate,
  winnerBadge,
  badge,
  actions,
  isExpanded,
  onClick,
  id,
  ariaControls,
  className,
}: DebateCardShellProps): React.JSX.Element {
  const affTeam = debate?.affTeam ?? [];
  const negTeam = debate?.negTeam ?? [];
  const judges = [...(debate?.judges ?? [])].sort(compareByLastName);
  const judgeNames = judges.map((u) => u.name ?? '?');
  const hasTeams = affTeam.length > 0 || negTeam.length > 0;
  const hasChevron = isExpanded !== undefined;
  const hasActions = actions != null;

  const details = (
    <BallotCardDetails
      date={debate?.date || 'No date'}
      event={debate ? DEBATE_EVENT_LABELS[debate.event] : 'Debate'}
      room={debate?.room}
      badge={badge}
      result={winnerBadge}
      title={debate?.caseTitle}
      judgeNames={judgeNames}
      participants={
        hasTeams ? (
          <>
            <span className="flex min-w-0 items-center gap-2">
              <SpeakerAvatars members={affTeam} />
              <span className="break-words text-aff dark:text-aff-d">{formatTeam(affTeam)}</span>
            </span>
            <span className="mx-0.5 text-xs font-normal text-slate-400 dark:text-slate-500">
              vs
            </span>
            <span className="flex min-w-0 items-center gap-2">
              <SpeakerAvatars members={negTeam} />
              <span className="break-words text-neg dark:text-neg-d">{formatTeam(negTeam)}</span>
            </span>
          </>
        ) : (
          <span>Speakers not selected</span>
        )
      }
    />
  );

  const chevron = hasChevron ? (
    <span className="text-slate-400 text-xs shrink-0" aria-hidden="true">
      {isExpanded ? '▲' : '▼'}
    </span>
  ) : null;

  const sharedClassName = cn('flex w-full items-center justify-between gap-3 px-5 py-4', className);

  // Actions live inside the card. Keep them as a sibling of the clickable
  // region so the kebab is not nested inside the navigate button.
  if (hasActions) {
    const main = (
      <>
        {details}
        {chevron}
      </>
    );
    return (
      <Card id={id} padding="sm" interactive={onClick != null} className={sharedClassName}>
        {onClick != null ? (
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left cursor-pointer bg-transparent border-0 p-0"
            onClick={onClick}
            aria-expanded={hasChevron ? isExpanded : undefined}
            aria-controls={ariaControls}
          >
            {main}
          </button>
        ) : (
          <div className="flex min-w-0 flex-1 items-center justify-between gap-3">{main}</div>
        )}
        <div className="shrink-0 self-center">{actions}</div>
      </Card>
    );
  }

  const content = (
    <>
      {details}
      {chevron}
    </>
  );

  if (onClick != null) {
    return (
      <Card
        as="button"
        interactive
        padding="sm"
        id={id}
        className={sharedClassName}
        onClick={onClick}
        aria-expanded={hasChevron ? isExpanded : undefined}
        aria-controls={ariaControls}
      >
        {content}
      </Card>
    );
  }

  return (
    <Card id={id} padding="sm" className={sharedClassName}>
      {content}
    </Card>
  );
}

function winnerLabel(winner: Winner | undefined): string {
  return winner === 'aff' ? 'Affirmative wins' : winner === 'neg' ? 'Negative wins' : '—';
}

interface DebateCardProps {
  debateId: string;
  /** When provided, skip the debate fetch and render immediately. */
  debate?: Debate | undefined;
  /** Winner label when judgeId is set; used with a provided debate (no second fetch). */
  winner?: Winner | undefined;
  judgeId?: string | undefined;
  badge?: React.ReactNode | undefined;
  /** Trailing control rendered inside the card on the right (e.g. kebab menu). */
  actions?: React.ReactNode | undefined;
  isExpanded?: boolean | undefined;
  onClick?: (() => void) | undefined;
  id?: string | undefined;
  ariaControls?: string | undefined;
  className?: string | undefined;
}

function DebateCardLoaded({
  debateId,
  debate: debateProp,
  winner: winnerProp,
  judgeId,
  badge,
  actions,
  isExpanded,
  onClick,
  id,
  ariaControls,
  className,
}: DebateCardProps): React.JSX.Element {
  const data = useDebateCard(debateId, judgeId).read();
  const debate = debateProp ?? data?.debate;
  const winner = winnerProp ?? data?.winner;
  const winnerBadge = judgeId != null ? winnerLabel(winner) : null;

  return (
    <DebateCardShell
      debate={debate}
      winnerBadge={winnerBadge}
      badge={badge}
      actions={actions}
      isExpanded={isExpanded}
      onClick={onClick}
      id={id}
      ariaControls={ariaControls}
      className={className}
    />
  );
}

export function DebateCard(props: DebateCardProps): React.JSX.Element {
  const {
    debate,
    winner,
    judgeId,
    badge,
    actions,
    isExpanded,
    onClick,
    id,
    ariaControls,
    className,
  } = props;

  // Callers that already have the debate paint immediately; no second fetch.
  if (debate !== undefined) {
    return (
      <DebateCardShell
        debate={debate}
        winnerBadge={judgeId != null ? winnerLabel(winner) : null}
        badge={badge}
        actions={actions}
        isExpanded={isExpanded}
        onClick={onClick}
        id={id}
        ariaControls={ariaControls}
        className={className}
      />
    );
  }

  return <DebateCardLoaded {...props} />;
}

export function SubmittedBallotCard({
  ballot,
  onClick,
}: {
  ballot: SubmittedBallotSummary;
  onClick: () => void;
}): React.JSX.Element {
  const team = (side: Winner): User[] =>
    ballot.speakerEvals
      .filter((evaluation) => evaluation.position.startsWith(side))
      .sort((a, b) => a.position.localeCompare(b.position))
      .flatMap((evaluation) => (evaluation.speaker ? [evaluation.speaker] : []));
  return (
    <DebateCardShell
      id={`history-ballot-${ballot.id}`}
      debate={
        ballot.debate ?? {
          date: ballot.submittedAt != null ? formatLocalYmd(new Date(ballot.submittedAt)) : '—',
          room: '',
          event: 'tp',
          affTeam: team('aff'),
          negTeam: team('neg'),
          judges: ballot.judge ? [ballot.judge] : [],
        }
      }
      badge={<BallotStatus submitted />}
      winnerBadge={winnerLabel(ballot.winner)}
      onClick={onClick}
    />
  );
}
