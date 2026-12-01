import { useState } from 'react';
import type { Role } from '../types.ts';
import { z } from 'zod';
import { PageLayout } from '@/site/PageLayout.tsx';
import { navigate } from '@/hooks/useHashRoute.ts';
import { useSpeechBallot, useUsers } from '../hooks/data.ts';
import { saveSpeechBallot, type SpeechBallot as SavedSpeechBallot } from '../data/speeches.ts';
import { createRecordId, errorMessage } from '../data/pocketbase.ts';
import { formatLocalYmd } from '../lib/dates.ts';
import { compareByLastName } from '../utils/format.ts';
import {
  emptySpeechDraft,
  SPEECH_EVENTS,
  SPEECH_GROUPS,
  SPEECH_SCALE,
  speechCriteria,
  speechDraftSchema,
  speechEventSchema,
  speechRubricUrl,
  speechSubmissionError,
  type SpeechDraft,
} from '../lib/speech.ts';
import { BackLink } from './BackLink.tsx';
import { Button } from './ui/Button.tsx';
import { Card } from './ui/Card.tsx';
import { FieldError, StatusNote } from './ui/FieldError.tsx';
import { Heading } from './ui/Heading.tsx';
import { Input } from './ui/Input.tsx';
import { Muted } from './ui/Muted.tsx';
import { Select } from './ui/Select.tsx';
import { Textarea } from './ui/Textarea.tsx';

export function SpeechBallot({
  ballotId,
  userId,
  role,
}: {
  ballotId: string;
  userId: string;
  role: Role;
}): React.JSX.Element {
  if (ballotId === 'new') {
    if (role !== 'parent' && role !== 'admin')
      return (
        <PageLayout>
          <FieldError>Only parents and judges can create speech ballots.</FieldError>
        </PageLayout>
      );
    return <SpeechEditor key={`new:${userId}`} userId={userId} />;
  }
  return <ExistingSpeech key={ballotId} ballotId={ballotId} userId={userId} />;
}

function ExistingSpeech({
  ballotId,
  userId,
}: {
  ballotId: string;
  userId: string;
}): React.JSX.Element {
  const live = useSpeechBallot(ballotId);
  const ballot = live.read();
  if (!ballot.submitted_at && ballot.judge === userId)
    return <SpeechEditor userId={userId} initial={ballot} />;
  const criteria = ballot.event ? speechCriteria(ballot.event) : [];
  return (
    <PageLayout title="Speech Ballot">
      <BackLink to="ballots" label="Ballots" />
      <Card padding="md" className="flex flex-col gap-4">
        <div>
          <Heading variant="page">{ballot.title || 'Speech Ballot'}</Heading>
          <Muted>
            {ballot.event ? SPEECH_EVENTS[ballot.event].label : 'Speech'} · {ballot.date} ·{' '}
            {ballot.submitted_at ? 'Submitted' : 'Draft'}
          </Muted>
        </div>
        <p>{ballot.expand?.speakers?.map((s) => s.name).join(' & ')}</p>
        <Muted>
          Judge: {ballot.expand?.judge?.name ?? '—'} · Time: {ballot.duration || '—'}
          {ballot.rank > 0 ? ` · Rank: ${ballot.rank}` : ''}
        </Muted>
        {(ballot.timer_issue || ballot.script_used) && (
          <Muted>
            {[ballot.timer_issue && 'Timer issue reported', ballot.script_used && 'Script used']
              .filter(Boolean)
              .join(' · ')}
          </Muted>
        )}
        <dl className="flex flex-col gap-3">
          {criteria.map(({ key, label }) => (
            <div
              key={key}
              className="flex justify-between border-b border-slate-200 pb-2 dark:border-slate-700"
            >
              <dt>{label}</dt>
              <dd>{ballot[key] || '—'} / 5</dd>
            </div>
          ))}
        </dl>
        <Heading variant="card">Feedback</Heading>
        <p className="whitespace-pre-wrap">{ballot.notes || 'No feedback yet.'}</p>
        {ballot.submitted_at && <StatusNote>Submitted speech ballots are final.</StatusNote>}
      </Card>
    </PageLayout>
  );
}

const localDraftSchema = z.object({
  id: z.string().regex(/^[a-z0-9]{15}$/),
  draft: speechDraftSchema,
});

function SpeechEditor({
  userId,
  initial,
}: {
  userId: string;
  initial?: SavedSpeechBallot;
}): React.JSX.Element {
  const usersLive = useUsers(true);
  const storageKey = `speech-draft:${userId}:${initial?.id ?? 'new'}`;
  const [local] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = localDraftSchema.safeParse(JSON.parse(saved));
        if (parsed.success) return parsed.data;
      }
    } catch {
      /* Storage may be unavailable. Explicit server saving still works. */
    }
    return {
      id: initial?.id ?? createRecordId(),
      draft: initial
        ? speechDraftSchema.parse(initial)
        : emptySpeechDraft(formatLocalYmd(new Date())),
    };
  });
  const [draft, setDraft] = useState(local.draft);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [storageError, setStorageError] = useState(false);
  const users = usersLive.read();
  const students = users
    .filter((u) => u.role === 'student' && (!u.archived || draft.speakers.includes(u.id)))
    .sort(compareByLastName);
  const event = draft.event ? SPEECH_EVENTS[draft.event] : null;
  const criteria = draft.event ? speechCriteria(draft.event) : [];

  function update(patch: Partial<SpeechDraft>): void {
    const next = { ...draft, ...patch };
    setDraft(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify({ id: local.id, draft: next }));
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
    setMessage('');
    setError('');
  }
  async function save(submit: boolean): Promise<void> {
    const validation = submit ? speechSubmissionError(draft) : null;
    if (validation) {
      setError(validation);
      return;
    }
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await saveSpeechBallot({ id: local.id, judgeId: userId, draft, submit });
      try {
        localStorage.removeItem(storageKey);
      } catch {
        /* The server copy is saved. */
      }
      if (submit) navigate('ballots');
      else if (!initial) navigate(`speech/${local.id}`);
      else setMessage('Draft saved. Only you and club admins can see it.');
    } catch (err) {
      setError(errorMessage(err, 'Could not save speech ballot. Your entries are still here.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <PageLayout title="Judge a speech">
      <BackLink to="ballots" label="Ballots" />
      <div className="mb-5">
        <Heading variant="page">Judge a speech</Heading>
        <Muted>Start with a blank ballot. No scheduled speech needed.</Muted>
      </div>
      <form
        className="flex flex-col gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          void save(true);
        }}
      >
        <fieldset disabled={busy} className="flex min-w-0 flex-col gap-5">
          <Card padding="md" className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 font-semibold">
              Speech event
              <Select
                value={draft.event}
                onChange={(e) => {
                  const parsed = speechEventSchema.safeParse(e.target.value);
                  const next = parsed.success ? parsed.data : '';
                  update({
                    event: next,
                    speakers: draft.speakers.slice(0, next === 'duo' ? 2 : 1),
                    content: 0,
                    organization: 0,
                    vocal: 0,
                    physical: 0,
                    characterization: 0,
                    blocking: 0,
                    impact: 0,
                  });
                }}
              >
                <option value="">Choose an event…</option>
                {SPEECH_GROUPS.map((group) => (
                  <optgroup key={group} label={group}>
                    {speechEventSchema.options
                      .filter((key) => SPEECH_EVENTS[key].category === group)
                      .map((key) => (
                        <option key={key} value={key}>
                          {SPEECH_EVENTS[key].label}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </Select>
            </label>
            <label className="flex flex-col gap-1 font-semibold">
              Speech date
              <Input
                type="date"
                value={draft.date}
                onChange={(e) => update({ date: e.target.value })}
              />
            </label>
            {Array.from({ length: draft.event === 'duo' ? 2 : 1 }, (_, index) => (
              <label key={index} className="flex flex-col gap-1 font-semibold">
                {draft.event === 'duo' ? `Student ${index + 1}` : 'Student'}
                <Select
                  value={draft.speakers[index] ?? ''}
                  onChange={(e) => {
                    const speakers = [...draft.speakers];
                    speakers[index] = e.target.value;
                    update({ speakers });
                  }}
                >
                  <option value="">Choose a student…</option>
                  {students.map((student) => (
                    <option
                      key={student.id}
                      value={student.id}
                      disabled={draft.speakers.some((id, i) => i !== index && id === student.id)}
                    >
                      {student.name ?? student.id}
                    </option>
                  ))}
                </Select>
              </label>
            ))}
            <label className="flex flex-col gap-1 font-semibold sm:col-span-2">
              Speech title or drawn topic <Muted as="span">Optional</Muted>
              <Input
                maxLength={500}
                value={draft.title}
                onChange={(e) => update({ title: e.target.value })}
              />
            </label>
          </Card>
          <Card padding="md" tone="inset" className="flex flex-col gap-3">
            <Heading variant="card">NCFCA judging guidance</Heading>
            <Muted>
              Give specific encouragement and one or two useful next steps. Evaluate what you heard
              and saw; judge independently. Refer rules or integrity concerns to club leadership.
            </Muted>
            <Muted>
              Rank reflects your overall judgment, rather than a calculated score total. Leave it
              blank when giving individual practice feedback.
            </Muted>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              <a
                className="text-nf-accent underline"
                href="https://ncfca.org/judge/speech/judge-prep/"
                target="_blank"
                rel="noreferrer"
              >
                NCFCA judge guide ↗
              </a>
              {draft.event && (
                <a
                  className="text-nf-accent underline"
                  href={speechRubricUrl(draft.event)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Official {event?.label} rubric ↗
                </a>
              )}
            </div>
          </Card>
          {criteria.length > 0 && (
            <section className="flex flex-col gap-3" aria-label="Speech rubric">
              <div>
                <Heading>Speech rubric</Heading>
                <Muted>2026–27 NCFCA criteria · Choose a score from 1 to 5 for each.</Muted>
              </div>
              {criteria.map(({ key, label, guidance }) => (
                <Card key={key} padding="md">
                  <fieldset>
                    <legend className="font-semibold">{label}</legend>
                    <Muted className="mb-3 mt-1">{guidance}</Muted>
                    <div className="grid grid-cols-5 gap-1 sm:gap-2">
                      {SPEECH_SCALE.map((level, index) => (
                        <label
                          key={level}
                          className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border-2 px-1 py-2 text-center text-xs ${draft[key] === index + 1 ? 'border-nf-accent bg-slate-100 dark:bg-slate-700' : 'border-slate-200 dark:border-slate-700'}`}
                        >
                          <Input
                            className="h-4 w-4! shrink-0 p-0 accent-nf-accent"
                            type="radio"
                            name={key}
                            value={index + 1}
                            checked={draft[key] === index + 1}
                            onChange={() => update({ [key]: index + 1 })}
                          />
                          <span className="text-base font-bold">{index + 1}</span>
                          <span className="text-[10px] sm:text-xs">{level}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </Card>
              ))}
            </section>
          )}
          <Card padding="md" className="flex flex-col gap-4">
            <Heading variant="card">Time & feedback</Heading>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1 font-semibold text-slate-700 dark:text-slate-200">
                Speech time
                <Muted as="span" size="xs" className="font-normal">
                  Minutes:seconds, as announced.
                </Muted>
                <Input
                  placeholder="6:30"
                  inputMode="text"
                  maxLength={8}
                  value={draft.duration}
                  onChange={(e) => update({ duration: e.target.value })}
                />
              </label>
              <label className="flex flex-col gap-1 font-semibold text-slate-700 dark:text-slate-200">
                Rank{' '}
                <Muted as="span" size="xs" className="font-normal">
                  Optional · among speeches you judged
                </Muted>
                <Select
                  value={draft.rank}
                  onChange={(e) => update({ rank: Number(e.target.value) })}
                >
                  <option value={0}>Individual practice — no rank</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Select>
              </label>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <Input
                type="checkbox"
                className="h-4 w-4! shrink-0 p-0"
                checked={draft.timer_issue}
                onChange={(e) => update({ timer_issue: e.target.checked })}
              />
              Timer issue (only if reported by the head judge)
            </label>
            <label className="flex items-center gap-2 text-sm">
              <Input
                type="checkbox"
                className="h-4 w-4! shrink-0 p-0"
                checked={draft.script_used}
                onChange={(e) => update({ script_used: e.target.checked })}
              />
              Script used
            </label>
            <label className="flex flex-col gap-1 font-semibold">
              Feedback
              <Textarea
                rows={4}
                maxLength={10000}
                placeholder="What worked well? What could the student try next time?"
                value={draft.notes}
                onChange={(e) => update({ notes: e.target.value })}
              />
            </label>
          </Card>
          <Muted>
            Save a draft to finish later. Submitting shares this ballot with the selected student
            {draft.event === 'duo' ? 's' : ''} and makes it final.
          </Muted>
          {storageError && (
            <FieldError>
              Browser draft storage is unavailable. Use Save draft to keep your work.
            </FieldError>
          )}
          {error && <FieldError>{error}</FieldError>}
          {message && <StatusNote>{message}</StatusNote>}
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => void save(false)}>
              Save draft
            </Button>
            <Button type="submit">{busy ? 'Saving…' : 'Submit speech ballot'}</Button>
          </div>
        </fieldset>
      </form>
    </PageLayout>
  );
}
