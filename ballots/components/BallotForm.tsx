import { useState } from 'react';
import { cn } from '@/lib/cn.ts';
import { useBallotDraft, useBallotDraftLoader } from '../hooks/useBallotDraft.ts';
import {
  DEBATE_EVENT_LABELS,
  positionLabel,
  positionsForEvent,
  type DebateEvent,
  type Position,
} from '../types.ts';
import { AutoTextarea } from './AutoTextarea.tsx';
import { BackLink } from './BackLink.tsx';
import { PageLayout } from '@/site/PageLayout.tsx';
import { SpeakerEvalCard } from './SpeakerEvalCard.tsx';
import { SpeakerPointGuide } from './SpeakerPointGuide.tsx';
import { SideLabel } from './ui/SideLabel.tsx';
import { scoringTotal } from '../utils/format.ts';
import { useUsers } from '../hooks/data.ts';
import type { User, Debate } from '../data/model.ts';

interface Props {
  debateId: string;
  judgeId: string;
  judgeName: string;
}

export function BallotForm({ debateId, judgeId, judgeName: _judgeName }: Props): React.JSX.Element {
  const { initial, debate } = useBallotDraftLoader(debateId === 'new' ? '' : debateId);
  if (debateId === 'new') return <StandaloneBallotForm judgeId={judgeId} initial={initial} />;
  if (!debate) {
    return (
      <PageLayout title="Judge">
        <BackLink to="dashboard" label="Dashboard" />
        <p className="text-slate-500 dark:text-slate-400">Debate not found.</p>
      </PageLayout>
    );
  }

  return (
    <BallotFormEditor
      key={debateId}
      debateId={debateId}
      debate={debate}
      judgeId={judgeId}
      initial={initial}
    />
  );
}

function StandaloneBallotForm({
  judgeId,
  initial,
}: {
  judgeId: string;
  initial: ReturnType<typeof useBallotDraftLoader>['initial'];
}): React.JSX.Element {
  const students = useUsers()
    .read()
    .filter((user) => user.role === 'student' && !user.archived);
  return (
    <BallotFormEditor
      debateId=""
      debate={null}
      judgeId={judgeId}
      initial={initial}
      students={students}
    />
  );
}

function syncStatusMessage(status: ReturnType<typeof useBallotDraft>['syncStatus']): string {
  switch (status) {
    case 'saved':
      return 'Saved';
    case 'saving':
    case 'pending':
      return 'Saving…';
    case 'error':
      return "Couldn't sync — your notes are safe on this device";
    default:
      return 'Saved';
  }
}

function BallotFormEditor({
  debateId,
  debate,
  initial,
  judgeId,
  students,
}: {
  debateId: string;
  debate: Debate | null;
  students?: User[];
  judgeId: string;
  initial: NonNullable<ReturnType<typeof useBallotDraftLoader>['initial']>;
}): React.JSX.Element {
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideCategory, setGuideCategory] = useState<{ category: string } | undefined>(undefined);

  const draft = useBallotDraft({ initial, debate, debateId, judgeId, students });
  const event: DebateEvent = draft.debate?.event ?? 'tp';
  const seats = positionsForEvent(event);
  const avatarURLs = Object.fromEntries(
    draft.students
      .filter((s): s is typeof s & { avatarUrl: string } => s.avatarUrl != null)
      .map((s) => [s.id, s.avatarUrl]),
  );

  function seatsForSide(side: 'aff' | 'neg'): Position[] {
    return seats.filter((pos) => pos.startsWith(side));
  }

  const rankedSpeakers = draft.rankOrder.filter((pos) => draft.speakers[pos].userId !== '');
  const ranksDifferFromPoints =
    draft.allScored &&
    rankedSpeakers.some((pos, index) =>
      rankedSpeakers
        .slice(index + 1)
        .some((later) => scoringTotal(draft.speakers[pos]) < scoringTotal(draft.speakers[later])),
    );

  const title = debate
    ? `Judge a debate — ${debate.date}, Room ${debate.room}`
    : 'Debate Ballot without a scheduled debate';

  return (
    <>
      <PageLayout title={title}>
        <div className="mb-0 flex items-center justify-between gap-3">
          <BackLink to="dashboard" label="Dashboard" />
          <button
            type="button"
            className="mb-3 text-sm font-medium text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1 cursor-pointer bg-transparent hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            onClick={() => setGuideOpen((o) => !o)}
          >
            Speaker Guide
          </button>
        </div>
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>{DEBATE_EVENT_LABELS[event]}</span>
            {debate && (
              <>
                <span>·</span>
                <span>{debate.date}</span>
                <span>·</span>
                <span>{debate.room}</span>
              </>
            )}
            {draft.debate?.caseTitle && (
              <>
                <span>·</span>
                <span className="truncate">{draft.debate.caseTitle}</span>
              </>
            )}
          </div>
          <div
            className={cn(
              'inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 px-2.5 py-1 text-xs font-medium rounded-full',
              draft.syncStatus === 'error'
                ? 'basis-full bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100'
                : draft.syncStatus === 'saving' || draft.syncStatus === 'pending'
                  ? 'ml-auto bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                  : 'ml-auto bg-emerald-100 text-emerald-800 dark:bg-emerald-800 dark:text-emerald-100',
            )}
            role="status"
            aria-label="Debate ballot save status"
            aria-live="polite"
          >
            <span>{syncStatusMessage(draft.syncStatus)}</span>
            {draft.syncStatus === 'error' && draft.syncError ? (
              <span className="opacity-80">({draft.syncError})</span>
            ) : null}
            {draft.syncStatus === 'error' && (
              <button
                type="button"
                className="font-semibold underline cursor-pointer bg-transparent border-none p-0 text-inherit"
                onClick={draft.retrySync}
              >
                Try again
              </button>
            )}
          </div>
        </div>

        {!debate && (
          <div className="mb-4 rounded-xl border border-slate-300 p-4 text-sm text-slate-600 dark:border-slate-600 dark:text-slate-300">
            <h1 className="mb-2 text-base font-semibold text-slate-800 dark:text-slate-100">
              Debate Ballot without a scheduled debate
            </h1>
            <p>
              Last resort: use this only when a club admin can’t create your debate in time. Select
              each student in speaking order and check the teams carefully before submitting. Your
              ballot will be saved without a linked debate.
            </p>
          </div>
        )}
        <fieldset disabled={draft.submitting} className="min-w-0 border-none p-0 m-0">
          {/* Decision */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-3 mb-4">
            <fieldset className="border-none p-0 m-0">
              <legend className="sr-only">Decision</legend>
              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                {(['aff', 'neg'] as const).map((side) => (
                  <label
                    key={side}
                    className={cn(
                      'inline-flex w-full items-center justify-center gap-2 px-4 py-3 border-2 rounded-xl cursor-pointer font-semibold text-sm transition-colors sm:w-auto sm:py-2',
                      draft.winner === side
                        ? side === 'aff'
                          ? 'border-aff bg-aff-bg dark:border-aff-d dark:bg-aff-bg-d text-aff dark:text-aff-d'
                          : 'border-neg bg-neg-bg dark:border-neg-d dark:bg-neg-bg-d text-neg dark:text-neg-d'
                        : 'border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:border-slate-300',
                    )}
                  >
                    <input
                      className="sr-only"
                      type="radio"
                      name="winner"
                      value={side}
                      checked={draft.winner === side}
                      onChange={() => draft.updateWinner(side)}
                    />
                    {side === 'aff' ? 'Affirmative wins' : 'Negative wins'}
                  </label>
                ))}
              </div>
              <div className="mt-3">
                <AutoTextarea
                  value={draft.rfd}
                  onChange={draft.updateRfd}
                  placeholder="Reason for decision…"
                />
              </div>
            </fieldset>
          </div>

          {/* Speakers — one column per side; Team Policy has two seats each. */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(['aff', 'neg'] as const).map((side) => (
              <div key={side}>
                <SideLabel side={side}>{side === 'aff' ? 'Affirmative' : 'Negative'}</SideLabel>
                {debate &&
                  event === 'tp' &&
                  seatsForSide(side).every((pos) => draft.speakers[pos].userId) && (
                    <fieldset
                      className="mb-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-800"
                      aria-label={`${side === 'aff' ? 'Affirmative' : 'Negative'} speaking order`}
                    >
                      <legend className="sr-only">Who speaks first?</legend>
                      <p className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                        Who speaks first?
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(side === 'aff' ? debate.affTeam : debate.negTeam).map((student) => {
                          const selected =
                            draft.orderConfirmed.includes(side) &&
                            draft.speakers[side === 'aff' ? 'aff1' : 'neg1'].userId === student.id;
                          return (
                            <label
                              key={student.id}
                              className={cn(
                                'relative flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-lg border-2 px-3 py-2 text-center text-sm font-semibold transition-colors focus-within:ring-2 focus-within:ring-nf-accent focus-within:ring-offset-2',
                                selected
                                  ? 'border-nf-blue bg-blue-50 text-nf-blue dark:border-nf-blue-d dark:bg-slate-700 dark:text-white'
                                  : 'border-slate-200 text-slate-600 hover:border-slate-400 dark:border-slate-600 dark:text-slate-300',
                              )}
                            >
                              <input
                                className="sr-only"
                                type="radio"
                                name={`${side}-first-speaker`}
                                value={student.id}
                                checked={selected}
                                onChange={() => draft.selectFirstSpeaker(side, student.id)}
                              />
                              {student.name ?? 'Student'}
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                  )}
                {seatsForSide(side).map((pos) => (
                  <SpeakerEvalCard
                    key={pos}
                    pos={pos}
                    label={
                      event === 'ld'
                        ? 'Debater'
                        : !debate ||
                            draft.orderConfirmed.includes(side) ||
                            !draft.speakers[side === 'aff' ? 'aff2' : 'neg2'].userId
                          ? positionLabel(event, pos)
                          : 'Speaker'
                    }
                    speaker={draft.speakers[pos]}
                    students={draft.students.filter(
                      (student) =>
                        student.id === draft.speakers[pos].userId ||
                        !Object.values(draft.speakers).some(
                          (speaker) => speaker.userId === student.id,
                        ),
                    )}
                    avatarURLs={avatarURLs}
                    activeCount={draft.activePositions.length}
                    currentRank={draft.rankOrder.indexOf(pos) + 1}
                    locked={draft.speakersLocked}
                    onUpdate={(patch) => draft.updateSpeaker(pos, patch)}
                    onRank={(rank) => draft.assignRank(pos, rank)}
                    onGuideOpen={(category) => {
                      setGuideCategory({ category });
                      setGuideOpen(true);
                    }}
                  />
                ))}
              </div>
            ))}
          </div>

          {draft.activePositions.length > 1 && (
            <div className="flex justify-end mt-1">
              <button
                type="button"
                className="text-xs text-slate-400 dark:text-slate-500 hover:text-nf-accent dark:hover:text-nf-accent cursor-pointer bg-transparent border-none"
                onClick={draft.suggestByPoints}
              >
                Auto-rank by points
              </button>
            </div>
          )}
          <div role="status" aria-live="polite">
            {ranksDifferFromPoints && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-900 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-100">
                <span aria-hidden="true" className="shrink-0">
                  ⓘ
                </span>
                <p>
                  Your speaker rankings differ from the point totals. That’s OK, but please
                  double-check that this reflects your intended order.
                </p>
              </div>
            )}
          </div>
          {/* Submit */}
          <div className="mt-6 flex flex-col items-center gap-1.5">
            <button
              className="w-full py-3 bg-nf-blue dark:bg-nf-blue-d enabled:hover:bg-nf-blue-mid text-white font-bold rounded-xl cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              disabled={!draft.canSubmit || draft.submitting}
              onClick={() => void draft.submit()}
            >
              {draft.submitting ? 'Submitting…' : 'Submit Debate Ballot'}
            </button>
            {!draft.canSubmit && (
              <p className="text-xs text-slate-400 dark:text-slate-500">
                {!debate && !draft.teamsComplete
                  ? 'Select at least one student on each side to submit.'
                  : !draft.orderComplete
                    ? 'Choose who speaks first for each team to submit.'
                    : draft.winner === undefined
                      ? 'Select a winner to submit.'
                      : !draft.allScored
                        ? 'Score all 6 areas for each speaker to submit.'
                        : 'Assign a rank to each speaker to submit.'}
              </p>
            )}
          </div>
        </fieldset>
      </PageLayout>

      <SpeakerPointGuide
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
        focusCategory={guideCategory}
      />
    </>
  );
}
