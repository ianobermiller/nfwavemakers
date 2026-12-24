import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
import { PendingTableRow } from '@/TableSkeleton.tsx';
import { JudgeSubmission } from '../JudgeSubmission.tsx';
import { useStudentFeedback } from '../../hooks/useDashboardHistory.ts';
import { HistoryControls } from './HistoryControls.tsx';
import { navigate } from '@/hooks/useHashRoute.ts';
import { compareByLastName } from '../../utils/format.ts';
import { ListTableRow, ListTableCell, ListTable, tableColumns } from '../ui/ListTable.tsx';
import { EmptyState } from '../ui/EmptyState.tsx';
import { Heading } from '../ui/Heading.tsx';
import { Muted } from '../ui/Muted.tsx';

export function StudentDashboard({ userId: _userId }: { userId: string }): React.JSX.Element {
  const history = useStudentFeedback();
  const groups = history.state.status === 'ready' ? history.state.data.items : [];
  return (
    <div>
      <Heading>Debate Ballots</Heading>
      {history.state.status === 'ready' && groups.length === 0 && (
        <EmptyState>No submitted debate ballots yet.</EmptyState>
      )}
      <ListTable label="Debate feedback" columns={tableColumns.feedback}>
        {groups.map((group) => {
          const displayDate = group.date || new Date(group.submittedAt).toLocaleDateString();
          const viewRoute = group.debateId
            ? `debate/${group.debateId}`
            : `ballot/${group.ballotId}`;
          const judgeNames = [...group.judgeNames].sort((a, b) =>
            compareByLastName(
              {
                name: a,
              },
              {
                name: b,
              },
            ),
          );
          return (
            <ListTableRow
              key={group.id}
              id={`feedback-${group.id}`}
              onClick={() => navigate(viewRoute)}
              xstyle={styles.feedbackRow}
            >
              <ListTableCell>
                <button
                  {...stylex.props(styles.feedbackButton)}
                  onClick={(event) => {
                    event.stopPropagation();
                    navigate(viewRoute);
                  }}
                >
                  <strong {...stylex.props(styles.debateDate)}>
                    {displayDate}
                    {group.room && (
                      <Muted as="span" xstyle={styles.debateRoom}>
                        · {group.room}
                      </Muted>
                    )}
                  </strong>
                </button>
              </ListTableCell>
              <ListTableCell>
                {judgeNames.map((name) => (
                  <Muted key={name} as="span" size="xs" xstyle={styles.judgeName}>
                    Judge: <JudgeSubmission name={name} submitted />
                  </Muted>
                ))}
              </ListTableCell>
            </ListTableRow>
          );
        })}
        {history.isLoadingMore && <PendingTableRow layout="feedback" />}
      </ListTable>
      <HistoryControls query={history} table="feedback" />
    </div>
  );
}

const styles = stylex.create({
  feedbackRow: {
    cursor: 'pointer',
  },
  feedbackButton: {
    minHeight: 'calc(var(--spacing) * 11)',
    width: '100%',
    textAlign: 'left',
  },
  debateDate: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.text,
  },
  debateRoom: {
    marginLeft: 'calc(var(--spacing) * 2)',
    fontWeight: 'var(--font-weight-normal)',
  },
  judgeName: {
    fontStyle: 'italic',
  },
});
