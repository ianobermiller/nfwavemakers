import { ContentSkeleton } from '@/ContentSkeleton.tsx';
import { Fragment, Suspense, useCallback, useState } from 'react';
import { cn } from '@/lib/cn.ts';
import * as Popover from '@radix-ui/react-popover';
import { listAdminBallots, restoreBallot, softDeleteBallot } from '../data/api.ts';
import type { Ballot } from '../data/model.ts';
import { useAdminBallotQuery } from '../hooks/useAdminBallotQuery.ts';
import { useUsers } from '../hooks/data.ts';
import { useUndoDelete } from '../hooks/useUndoDelete.ts';
import { PageLayout } from '@/site/PageLayout.tsx';
import { ScoringRows } from './ScoringRows.tsx';
import { positionLabel, positionsForEvent, type DebateEvent } from '../types.ts';
import { formatSpeakerName, formatTeam, scoringTotal } from '../utils/format.ts';
import { Avatar } from './Avatar.tsx';
import { SpeakerNotes } from './SpeakerNotes.tsx';
import { JudgeSubmission } from './JudgeSubmission.tsx';
import { ListTable, tableColumns } from './ui/ListTable.tsx';
import { Button } from './ui/Button.tsx';
import { UserPicker } from './UserPicker.tsx';
import { MoreActionsButton } from './ui/MoreActionsButton.tsx';
import { SegmentedControl } from './ui/SegmentedControl.tsx';
import { SpeechBallots } from './dashboard/SpeechBallots.tsx';

type BallotKind = 'speech' | 'debate';

export function AdminBallots(): React.JSX.Element {
  return (
    <PageLayout adminSection="admin-ballots" title="All Ballots">
      <h1 className="mb-4 text-lg font-bold text-slate-800 dark:text-slate-100">All Ballots</h1>
      <Ballots />
    </PageLayout>
  );
}

function Ballots(): React.JSX.Element {
  const [kind, setKind] = useState<BallotKind>('speech');
  const [userId, setUserId] = useState('');
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end gap-4">
        <SegmentedControl
          label="Ballot type"
          options={[
            { value: 'speech', label: 'Speech' },
            { value: 'debate', label: 'Debate' },
          ]}
          value={kind}
          onChange={setKind}
        />
        <div className="w-full sm:w-64">
          <label htmlFor="admin-ballot-user" className="sr-only">
            User
          </label>
          <Suspense fallback={<BallotUserFilter value={userId} onChange={setUserId} />}>
            <LoadedBallotUserFilter value={userId} onChange={setUserId} />
          </Suspense>
        </div>
      </div>
      <Suspense fallback={<ContentSkeleton table="speech" label="Loading ballots" />}>
        {kind === 'speech' ? (
          <SpeechBallots role="admin" userId={userId} adminTable />
        ) : (
          <DebateBallots key={userId} userId={userId} />
        )}
      </Suspense>
    </>
  );
}

interface BallotUserFilterProps {
  value: string;
  onChange: (id: string) => void;
}

function BallotUserFilter({
  value,
  onChange,
  users,
}: BallotUserFilterProps & {
  users?: Parameters<typeof UserPicker>[0]['users'];
}): React.JSX.Element {
  return (
    <UserPicker
      id="admin-ballot-user"
      className="h-12"
      users={users ?? []}
      disabled={users === undefined}
      value={value}
      onChange={onChange}
      placeholder="All users"
      emptySelectionLabel="All users"
    />
  );
}

function LoadedBallotUserFilter(props: BallotUserFilterProps): React.JSX.Element {
  const users = useUsers(true).read();
  return <BallotUserFilter {...props} users={users} />;
}

function DebateBallots({ userId }: { userId: string }): React.JSX.Element {
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState<string | null>(null);
  const load = useCallback(() => listAdminBallots({ page, userId }), [page, userId]);
  const query = useAdminBallotQuery(load, () => true);
  const { pendingDeletes, softDelete, undo } = useUndoDelete<Ballot>(
    (ballot) => softDeleteBallot(ballot.id),
    (ballot) => {
      void restoreBallot(ballot.id);
    },
  );
  const { state, retry } = query;
  if (state.status === 'loading')
    return <ContentSkeleton table="ballots" label="Loading debate ballots" />;
  return (
    <>
      {state.error && (
        <div role="alert" className="my-3 text-sm text-red-600 dark:text-red-400">
          <p>{state.error}</p>
          <Button variant="text" onClick={retry}>
            Try again
          </Button>
        </div>
      )}
      {state.status === 'ready' && (
        <>
          {state.data.items.length === 0 && pendingDeletes.size === 0 && (
            <p className="py-8 text-sm text-slate-500 dark:text-slate-400">
              No debate ballots found.
            </p>
          )}
          <ListTable
            label="Debate ballots"
            className="sm:table-fixed"
            columns={tableColumns.ballots}
          >
            {[...pendingDeletes.values()].map((ballot) => (
              <tr key={ballot.id}>
                <td colSpan={4}>
                  <span>Ballot deleted.</span>{' '}
                  <Button variant="text" onClick={() => undo(ballot.id)}>
                    Undo
                  </Button>
                </td>
              </tr>
            ))}
            {state.data.items
              .filter((ballot) => !pendingDeletes.has(ballot.id))
              .map((ballot) => {
                const isOpen = expanded === ballot.id;
                const affTeam =
                  ballot.debate?.affTeam ??
                  ballot.speakerEvals
                    .filter((ev) => ev.position.startsWith('aff'))
                    .map((ev) => ev.speaker);
                const negTeam =
                  ballot.debate?.negTeam ??
                  ballot.speakerEvals
                    .filter((ev) => ev.position.startsWith('neg'))
                    .map((ev) => ev.speaker);
                const speakers =
                  affTeam.length || negTeam.length
                    ? `${formatTeam(affTeam.filter((user) => user !== null))} vs ${formatTeam(negTeam.filter((user) => user !== null))}`
                    : 'Speakers not selected';
                const date =
                  ballot.debate?.date ||
                  (ballot.submittedAt
                    ? new Date(ballot.submittedAt).toLocaleDateString()
                    : 'No date');
                const judge = (
                  <JudgeSubmission
                    name={ballot.judge?.name ?? 'Unknown judge'}
                    submitted={ballot.submittedAt !== undefined}
                  />
                );
                return (
                  <Fragment key={ballot.id}>
                    <tr>
                      <td>
                        <button
                          id={`ballot-btn-${ballot.id}`}
                          className="min-h-11 w-full text-left"
                          aria-expanded={isOpen}
                          aria-controls={`ballot-panel-${ballot.id}`}
                          onClick={() => setExpanded(isOpen ? null : ballot.id)}
                        >
                          <span className="block font-semibold">{speakers}</span>
                          <span className="block text-xs text-slate-500 dark:text-slate-400">
                            {ballot.debate?.caseTitle || 'Untitled debate'}
                          </span>
                          <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400 sm:hidden">
                            {date}
                            {ballot.debate?.room && ` · ${ballot.debate.room}`}
                          </span>
                        </button>
                        <span className="block text-xs sm:hidden">Judge: {judge}</span>
                      </td>
                      <td className="hidden text-xs sm:table-cell">
                        <span className="block font-medium">{date}</span>
                        <span>{ballot.debate?.room}</span>
                      </td>
                      <td className="hidden text-xs sm:table-cell">{judge}</td>
                      <td>
                        <BallotActionsMenu onDelete={() => void softDelete(ballot.id, ballot)} />
                      </td>
                    </tr>
                    {isOpen && (
                      <tr>
                        <td colSpan={4}>
                          <div
                            id={`ballot-panel-${ballot.id}`}
                            role="region"
                            aria-labelledby={`ballot-btn-${ballot.id}`}
                            className="py-3"
                          >
                            <BallotSummary ballot={ballot} />
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
          </ListTable>
          {(page > 1 || state.data.hasMore) && (
            <nav
              aria-label="Debate ballot pages"
              className="flex items-center justify-between gap-3 py-4"
            >
              <Button
                variant="neutral"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Previous
              </Button>
              <span className="text-xs text-slate-500 dark:text-slate-400">Page {page}</span>
              <Button
                variant="neutral"
                size="sm"
                disabled={!state.data.hasMore}
                onClick={() => setPage(page + 1)}
              >
                Next
              </Button>
            </nav>
          )}
        </>
      )}
    </>
  );
}

function BallotActionsMenu({ onDelete }: { onDelete: () => void }): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <MoreActionsButton aria-label="Ballot actions" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          role="menu"
          align="end"
          sideOffset={4}
          className="z-50 min-w-36 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          <button
            type="button"
            role="menuitem"
            className="w-full px-3 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-slate-50 dark:text-red-400 dark:hover:bg-slate-700"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            Delete
          </button>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function BallotSummary({ ballot }: { ballot: Ballot }): React.JSX.Element {
  const evals = ballot.speakerEvals;
  const event: DebateEvent = ballot.debate?.event ?? 'tp';
  const seats = positionsForEvent(event);
  const evalsByPos = Object.fromEntries(
    seats.map((pos) => [pos, evals.find((e) => e.position === pos)]),
  );

  return (
    <div>
      <div className="flex items-center gap-3 mb-3 flex-wrap">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Judge: {ballot.judge?.name ?? '—'}
        </span>
        <span
          className={cn(
            'text-xs font-semibold px-2 py-0.5 rounded-full',
            ballot.winner === 'aff'
              ? 'bg-aff-bg dark:bg-aff-bg-d text-aff dark:text-aff-d'
              : ballot.winner === 'neg'
                ? 'bg-neg-bg dark:bg-neg-bg-d text-neg dark:text-neg-d'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-500',
          )}
        >
          {ballot.winner === 'aff'
            ? 'Aff wins'
            : ballot.winner === 'neg'
              ? 'Neg wins'
              : 'No decision'}
        </span>
      </div>
      {ballot.reasonForDecision && (
        <p className="text-xs text-slate-600 dark:text-slate-300 mb-3 whitespace-pre-wrap">
          {ballot.reasonForDecision}
        </p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {(['aff', 'neg'] as const).map((side) => (
          <div key={side}>
            <div
              className={cn(
                'text-xs font-bold uppercase tracking-wider px-2 py-1 rounded mb-2',
                side === 'aff'
                  ? 'bg-aff-bg dark:bg-aff-bg-d text-aff dark:text-aff-d'
                  : 'bg-neg-bg dark:bg-neg-bg-d text-neg dark:text-neg-d',
              )}
            >
              {side === 'aff' ? 'Affirmative' : 'Negative'}
            </div>
            {seats
              .filter((pos) => pos.startsWith(side))
              .map((pos) => {
                const ev = evalsByPos[pos];
                if (!ev) return null;
                const total = scoringTotal(ev);
                return (
                  <div
                    key={pos}
                    className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700 rounded-lg px-3 py-2 mb-2"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        {ev.speaker?.id && (
                          <Avatar
                            name={ev.speaker.name ?? ev.speaker.id}
                            imageURL={ev.speaker.avatarUrl ?? undefined}
                            size="xs"
                          />
                        )}
                        <span>
                          {event === 'ld' ? 'Debater' : positionLabel(event, pos)}
                          {ev.speaker?.name && (
                            <span className="ml-1.5 text-slate-700 dark:text-slate-200 font-semibold">
                              {formatSpeakerName(ev.speaker.name)}
                            </span>
                          )}
                          {ev.rank != null && (
                            <span className="ml-1.5 text-slate-400 dark:text-slate-500 font-normal">
                              · #{ev.rank}
                            </span>
                          )}
                        </span>
                      </span>
                      {total > 0 && (
                        <span className="text-xs font-bold text-nf-blue dark:text-nf-blue-d">
                          {total}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <ScoringRows scores={ev} />
                    </div>
                    {ev.notes && <SpeakerNotes notes={ev.notes} />}
                  </div>
                );
              })}
          </div>
        ))}
      </div>
    </div>
  );
}
