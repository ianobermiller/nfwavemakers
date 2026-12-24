import { PendingTableRow } from '@/TableSkeleton.tsx';
import { JudgeSubmission } from '../JudgeSubmission.tsx';
import { useStudentFeedback } from '../../hooks/useDashboardHistory.ts';
import { HistoryControls } from './HistoryControls.tsx';
import { navigate } from '@/hooks/useHashRoute.ts';
import { compareByLastName } from '../../utils/format.ts';
import { ListTable, tableColumns } from '../ui/ListTable.tsx';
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
            compareByLastName({ name: a }, { name: b }),
          );
          return (
            <tr
              key={group.id}
              id={`feedback-${group.id}`}
              onClick={() => navigate(viewRoute)}
              className="cursor-pointer"
            >
              <td>
                <button
                  className="min-h-11 w-full text-left"
                  onClick={(event) => {
                    event.stopPropagation();
                    navigate(viewRoute);
                  }}
                >
                  <strong className="text-sm text-slate-800 dark:text-slate-100">
                    {displayDate}
                    {group.room && (
                      <Muted as="span" className="ml-2 font-normal">
                        · {group.room}
                      </Muted>
                    )}
                  </strong>
                </button>
              </td>
              <td>
                {judgeNames.map((name) => (
                  <Muted key={name} as="span" size="xs" className="italic">
                    Judge: <JudgeSubmission name={name} submitted />
                  </Muted>
                ))}
              </td>
            </tr>
          );
        })}
        {history.isLoadingMore && <PendingTableRow layout="feedback" />}
      </ListTable>
      <HistoryControls query={history} table="feedback" />
    </div>
  );
}
