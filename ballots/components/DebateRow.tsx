import { ListTableRow, ListTableCell } from './ui/ListTable.tsx';
import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import type { Debate, User, SubmittedBallotSummary } from '../data/model.ts';
import { useDebateCard } from '../hooks/data.ts';
import type { Winner } from '../types.ts';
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
      <span {...stylex.props(styles.matchup)}>
        {affTeam.length || negTeam.length ? (
          <>
            <span
              {...stylex.props(styles.teamName)}
              title={affTeam.map((member) => member.name ?? member.id).join(' / ')}
            >
              {formatTeam(affTeam)}
            </span>
            <span {...stylex.props(styles.versus)}>vs</span>
            <span
              {...stylex.props(styles.teamName)}
              title={negTeam.map((member) => member.name ?? member.id).join(' / ')}
            >
              {formatTeam(negTeam)}
            </span>
          </>
        ) : (
          'Speakers not selected'
        )}
      </span>
      {winnerBadge && <span {...stylex.props(styles.winnerBadge)}>{winnerBadge}</span>}
      {debate?.caseTitle && <span {...stylex.props(styles.winnerBadge)}>{debate.caseTitle}</span>}
      <span {...stylex.props(styles.judgeSummary)}>
        {debate?.date || 'No date'}
        {debate?.room && ` · ${debate.room}`}
      </span>
    </>
  );
  return (
    <ListTableRow
      id={isExpanded === undefined ? id : undefined}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
      xstyle={onClick ? styles.interactiveRow : undefined}
    >
      <ListTableCell xstyle={styles.debateCell}>
        {onClick ? (
          <button
            type="button"
            id={isExpanded !== undefined ? id : undefined}
            {...stylex.props(styles.debateButton)}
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
          <span {...stylex.props(styles.judgeSummary)}>
            Judge{judges.length === 1 ? '' : 's'}:{' '}
            <span {...stylex.props(styles.judgeNames)}>{judgeNames}</span>
          </span>
        )}
      </ListTableCell>
      <ListTableCell xstyle={styles.dateCell}>
        <span {...stylex.props(styles.date)}>{debate?.date || 'No date'}</span>
        <span {...stylex.props(styles.room)}>{debate?.room || '—'}</span>
      </ListTableCell>
      <ListTableCell xstyle={styles.judgesCell}>
        <span {...stylex.props(styles.judgeLabel)}>Judge{judges.length === 1 ? '' : 's'}: </span>
        <span {...stylex.props(styles.judgeName)}>{judges.length ? judgeNames : '—'}</span>
      </ListTableCell>
      {(actions != null || isExpanded !== undefined) && (
        <ListTableCell onClick={(event) => event.stopPropagation()}>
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
                {...stylex.props(styles.expandButton)}
              >
                {isExpanded ? '−' : '+'}
              </button>
            ) : null)}
        </ListTableCell>
      )}
    </ListTableRow>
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

const styles = stylex.create({
  matchup: {
    display: 'flex',
    minWidth: 'calc(var(--spacing) * 0)',
    alignItems: 'baseline',
    gap: 'calc(var(--spacing) * 1)',
    fontWeight: 'var(--font-weight-semibold)',
  },
  teamName: {
    minWidth: 'calc(var(--spacing) * 0)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  versus: {
    flexShrink: 0,
    fontWeight: 'var(--font-weight-normal)',
    color: colors.textMuted,
  },
  winnerBadge: {
    display: 'block',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    fontWeight: 'var(--font-weight-normal)',
    color: colors.textMuted,
  },
  judgeSummary: {
    marginTop: 'calc(var(--spacing) * 1)',
    display: {
      default: 'block',
      '@media (width >= 40rem)': 'none',
    },
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    fontWeight: 'var(--font-weight-normal)',
    color: colors.textMuted,
  },
  interactiveRow: {
    cursor: 'pointer',
  },
  debateCell: {
    width: {
      default: '100%',
      '@media (width >= 40rem)': '48%',
    },
    maxWidth: 'calc(var(--spacing) * 0)',
  },
  debateButton: {
    minHeight: 'calc(var(--spacing) * 11)',
    width: '100%',
    textAlign: 'left',
  },
  judgeNames: {
    display: 'inline-flex',
    flexWrap: 'wrap',
    columnGap: 'calc(var(--spacing) * 3)',
    rowGap: 'calc(var(--spacing) * 1)',
    verticalAlign: 'middle',
  },
  dateCell: {
    display: {
      default: 'none',
      '@media (width >= 40rem)': 'table-cell',
    },
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    whiteSpace: 'nowrap',
  },
  date: {
    display: 'block',
    fontWeight: 'var(--font-weight-medium)',
  },
  room: {
    color: colors.textMuted,
  },
  judgesCell: {
    display: {
      default: 'none',
      '@media (width >= 40rem)': 'table-cell',
    },
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
  },
  judgeLabel: {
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
  judgeName: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 'calc(var(--spacing) * 1)',
  },
  expandButton: {
    minHeight: 'calc(var(--spacing) * 11)',
    minWidth: 'calc(var(--spacing) * 6)',
    color: 'var(--color-slate-400)',
  },
});
