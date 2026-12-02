import type { Debate, User, SubmittedBallotSummary } from '../data/model.ts';
import { useDebateCard } from '../hooks/data.ts';
import { DEBATE_EVENT_LABELS, type Winner } from '../types.ts';
import { formatLocalYmd } from '../lib/dates.ts';
import { compareByLastName, formatTeam } from '../utils/format.ts';
import { JudgeSubmission } from './JudgeSubmission.tsx';

interface DebateRowShellProps {
  debate:
    | Pick<
        Debate,
        | 'date'
        | 'room'
        | 'event'
        | 'caseTitle'
        | 'affTeam'
        | 'negTeam'
        | 'judges'
        | 'submittedJudgeIds'
      >
    | undefined;
  winnerBadge: string | null;
  actions?: React.ReactNode | undefined;
  isExpanded?: boolean | undefined;
  onClick?: (() => void) | undefined;
  id?: string | undefined;
  ariaControls?: string | undefined;
}

function DebateRowShell({
  debate,
  winnerBadge,
  actions,
  isExpanded,
  onClick,
  id,
  ariaControls,
}: DebateRowShellProps): React.JSX.Element {
  const affTeam = debate?.affTeam ?? [];
  const negTeam = debate?.negTeam ?? [];
  const judges = [...(debate?.judges ?? [])].sort(compareByLastName);
  const judgeNames = judges.map((judge) => (
    <JudgeSubmission
      key={judge.id}
      name={judge.name ?? '?'}
      submitted={debate?.submittedJudgeIds?.includes(judge.id) ?? null}
    />
  ));
  const label = (
    <>
      <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
        {debate ? DEBATE_EVENT_LABELS[debate.event] : 'Debate'}
      </span>
      <span className="flex min-w-0 items-baseline gap-1 font-semibold">
        {affTeam.length || negTeam.length ? (
          <>
            <span
              className="min-w-0 truncate"
              title={affTeam.map((member) => member.name ?? member.id).join(' / ')}
            >
              {formatTeam(affTeam)}
            </span>
            <span className="shrink-0 font-normal text-slate-500 dark:text-slate-400">vs</span>
            <span
              className="min-w-0 truncate"
              title={negTeam.map((member) => member.name ?? member.id).join(' / ')}
            >
              {formatTeam(negTeam)}
            </span>
          </>
        ) : (
          'Speakers not selected'
        )}
      </span>
      {winnerBadge && (
        <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
          {winnerBadge}
        </span>
      )}
      {debate?.caseTitle && (
        <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
          {debate.caseTitle}
        </span>
      )}
      <span className="mt-1 block text-xs font-normal text-slate-500 dark:text-slate-400 sm:hidden">
        {debate?.date || 'No date'}
        {debate?.room && ` · ${debate.room}`}
      </span>
    </>
  );
  return (
    <tr
      id={isExpanded === undefined ? id : undefined}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
      className={onClick ? 'cursor-pointer' : undefined}
    >
      <td className="w-full max-w-0 sm:w-[48%]">
        {onClick ? (
          <button
            type="button"
            id={isExpanded !== undefined ? id : undefined}
            className="min-h-11 w-full text-left"
            aria-label={[
              debate?.date,
              debate?.room,
              debate?.caseTitle,
              formatTeam(affTeam),
              'vs',
              formatTeam(negTeam),
            ]
              .filter(Boolean)
              .join(' · ')}
            onClick={(event) => {
              event.stopPropagation();
              onClick();
            }}
            aria-expanded={isExpanded}
            aria-controls={ariaControls}
          >
            {label}
          </button>
        ) : (
          <div>{label}</div>
        )}
        {judges.length > 0 && (
          <span className="mt-1 block text-xs font-normal text-slate-500 dark:text-slate-400 md:hidden">
            Judge{judges.length === 1 ? '' : 's'}:{' '}
            <span className="inline-flex flex-wrap gap-x-3 gap-y-1 align-middle">{judgeNames}</span>
          </span>
        )}
      </td>
      <td className="hidden whitespace-nowrap text-xs sm:table-cell">
        <span className="block font-medium">{debate?.date || 'No date'}</span>
        <span className="text-slate-500 dark:text-slate-400">{debate?.room || '—'}</span>
      </td>
      <td className="hidden text-xs md:table-cell">
        <span className="sr-only">Judge{judges.length === 1 ? '' : 's'}: </span>
        <span className="flex flex-col items-start gap-1">{judges.length ? judgeNames : '—'}</span>
      </td>
      {(actions != null || isExpanded !== undefined) && (
        <td onClick={(event) => event.stopPropagation()}>
          {actions ??
            (isExpanded !== undefined ? (
              <button
                type="button"
                aria-label={isExpanded ? 'Collapse debate' : 'Expand debate'}
                aria-expanded={isExpanded}
                aria-controls={ariaControls}
                onClick={(event) => {
                  event.stopPropagation();
                  onClick?.();
                }}
                className="min-h-11 min-w-6 text-slate-400"
              >
                {isExpanded ? '−' : '+'}
              </button>
            ) : null)}
        </td>
      )}
    </tr>
  );
}

function winnerLabel(winner: Winner | undefined): string {
  return winner === 'aff' ? 'Affirmative wins' : winner === 'neg' ? 'Negative wins' : '—';
}

interface DebateRowProps {
  debateId: string;
  /** When provided, skip the debate fetch and render immediately. */
  debate?: Debate | undefined;
  /** Winner label when judgeId is set; used with a provided debate (no second fetch). */
  winner?: Winner | undefined;
  judgeId?: string | undefined;
  /** Trailing control rendered inside the row on the right (e.g. kebab menu). */
  actions?: React.ReactNode | undefined;
  isExpanded?: boolean | undefined;
  onClick?: (() => void) | undefined;
  id?: string | undefined;
  ariaControls?: string | undefined;
}

function DebateRowLoaded({
  debateId,
  debate: debateProp,
  winner: winnerProp,
  judgeId,
  actions,
  isExpanded,
  onClick,
  id,
  ariaControls,
}: DebateRowProps): React.JSX.Element {
  const data = useDebateCard(debateId, judgeId).read();
  const debate = debateProp ?? data?.debate;
  const winner = winnerProp ?? data?.winner;
  const winnerBadge = judgeId != null ? winnerLabel(winner) : null;

  return (
    <DebateRowShell
      debate={debate}
      winnerBadge={winnerBadge}
      actions={actions}
      isExpanded={isExpanded}
      onClick={onClick}
      id={id}
      ariaControls={ariaControls}
    />
  );
}

export function DebateRow(props: DebateRowProps): React.JSX.Element {
  const { debate, winner, judgeId, actions, isExpanded, onClick, id, ariaControls } = props;

  // Callers that already have the debate paint immediately; no second fetch.
  if (debate !== undefined) {
    return (
      <DebateRowShell
        debate={debate}
        winnerBadge={judgeId != null ? winnerLabel(winner) : null}
        actions={actions}
        isExpanded={isExpanded}
        onClick={onClick}
        id={id}
        ariaControls={ariaControls}
      />
    );
  }

  return <DebateRowLoaded {...props} />;
}

export function SubmittedBallotRow({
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
    <DebateRowShell
      id={`history-ballot-${ballot.id}`}
      debate={
        ballot.debate ?? {
          date: ballot.submittedAt != null ? formatLocalYmd(new Date(ballot.submittedAt)) : '—',
          room: '',
          event: 'tp',
          affTeam: team('aff'),
          negTeam: team('neg'),
          judges: ballot.judge ? [ballot.judge] : [],
          submittedJudgeIds: ballot.judge ? [ballot.judge.id] : [],
        }
      }
      winnerBadge={winnerLabel(ballot.winner)}
      onClick={onClick}
    />
  );
}
