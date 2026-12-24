import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
import { navigate } from '@/hooks/useHashRoute.ts';
import { useSpeechBallots } from '../../hooks/data.ts';
import { SPEECH_EVENTS } from '../../lib/speech.ts';
import type { Role } from '../../types.ts';
import { ListTableRow, ListTableCell, ListTable, tableColumns } from '../ui/ListTable.tsx';
import { JudgeSubmission } from '../JudgeSubmission.tsx';
import { Button } from '../ui/Button.tsx';
import { Heading } from '../ui/Heading.tsx';
import { Muted } from '../ui/Muted.tsx';

export function SpeechBallots({
  role,
  judgeId,
  userId = '',
  adminTable = false,
}: {
  role: Role;
  userId?: string;
  adminTable?: boolean;
  judgeId?: string | undefined;
}): React.JSX.Element {
  const live = useSpeechBallots(judgeId);
  const ballots = live
    .read()
    .filter((ballot) => !userId || ballot.judge === userId || ballot.speakers.includes(userId));
  return (
    <section aria-label="Speech Ballots" {...stylex.props(styles.section)}>
      {!adminTable && (
        <div {...stylex.props(styles.header)}>
          <Heading>Speech Ballots</Heading>
          <Button size="md" onClick={() => navigate('speech/new')}>
            Judge a speech
          </Button>
        </div>
      )}
      {ballots.length === 0 && (
        <Muted>
          {adminTable
            ? 'No speech ballots found.'
            : role === 'student'
              ? 'Give a peer feedback with a speech ballot. Ballots you write and feedback you receive will appear here.'
              : 'Open a blank speech ballot for any speech. No admin setup needed.'}
        </Muted>
      )}
      {ballots.length > 0 && (
        <ListTable label="Speech ballots" xstyle={styles.table} columns={tableColumns.speech}>
          {ballots.map((ballot) => (
            <ListTableRow key={ballot.id}>
              <ListTableCell xstyle={styles.speechCell}>
                <button
                  {...stylex.props(styles.speechButton)}
                  onClick={() => navigate(`speech/${ballot.id}`)}
                >
                  <span {...stylex.props(styles.speechTitle)}>
                    {ballot.expand?.speakers?.map((speaker) => speaker.name).join(' & ') ||
                      'Student not selected'}
                  </span>
                  <span {...stylex.props(styles.speechMetadata)}>
                    {ballot.title || 'Untitled speech'} ·{' '}
                    {ballot.event ? SPEECH_EVENTS[ballot.event].label : 'Event not selected'}
                  </span>
                  <span {...stylex.props(styles.judgeName)}>{ballot.date || 'No date'}</span>
                </button>
                <span {...stylex.props(styles.judgeName)}>
                  Judge:{' '}
                  <JudgeSubmission
                    name={ballot.expand?.judge?.name ?? '—'}
                    submitted={Boolean(ballot.submitted_at)}
                  />
                </span>
              </ListTableCell>
              <ListTableCell xstyle={styles.dateCell}>
                <span {...stylex.props(styles.date)}>{ballot.date || 'No date'}</span>
              </ListTableCell>
              <ListTableCell xstyle={styles.actionsCell}>
                <JudgeSubmission
                  name={ballot.expand?.judge?.name ?? '—'}
                  submitted={Boolean(ballot.submitted_at)}
                />
              </ListTableCell>
            </ListTableRow>
          ))}
        </ListTable>
      )}
    </section>
  );
}

const styles = stylex.create({
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 3)',
  },
  header: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'calc(var(--spacing) * 3)',
  },
  table: {
    tableLayout: {
      default: null,
      '@media (width >= 40rem)': 'fixed',
    },
  },
  speechCell: {
    width: {
      default: '100%',
      '@media (width >= 40rem)': '48%',
    },
    maxWidth: 'calc(var(--spacing) * 0)',
  },
  speechButton: {
    minHeight: 'calc(var(--spacing) * 11)',
    width: '100%',
    textAlign: 'left',
  },
  speechTitle: {
    display: 'block',
    fontWeight: 'var(--font-weight-semibold)',
  },
  speechMetadata: {
    display: 'block',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    color: colors.textMuted,
  },
  judgeName: {
    marginTop: 'calc(var(--spacing) * 1)',
    display: {
      default: 'block',
      '@media (width >= 40rem)': 'none',
    },
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    color: colors.textMuted,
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
  actionsCell: {
    display: {
      default: 'none',
      '@media (width >= 40rem)': 'table-cell',
    },
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
  },
});
