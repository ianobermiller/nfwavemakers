import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import { useState } from 'react';
import { z } from 'zod';
import { PageLayout } from '@/site/PageLayout.tsx';
import { navigate } from '@/hooks/useHashRoute.ts';
import { useSpeechBallot, useUsers } from '../hooks/data.ts';
import { saveSpeechBallot, type SpeechBallot as SavedSpeechBallot } from '../data/speeches.ts';
import { createRecordId, errorMessage } from '../data/pocketbase.ts';
import { formatLocalYmd } from '../lib/dates.ts';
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
import { UserPicker } from './UserPicker.tsx';
import { BackLink } from './BackLink.tsx';
import { Button } from './ui/Button.tsx';
import { Card } from './ui/Card.tsx';
import { FieldError, StatusNote } from './ui/FieldError.tsx';
import { FieldLabel } from './ui/FieldLabel.tsx';
import { Heading } from './ui/Heading.tsx';
import { Input } from './ui/Input.tsx';
import { Muted } from './ui/Muted.tsx';
import { Select } from './ui/Select.tsx';
import { Textarea } from './ui/Textarea.tsx';

export function SpeechBallot({
  ballotId,
  userId,
}: {
  ballotId: string;
  userId: string;
}): React.JSX.Element {
  if (ballotId === 'new') {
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
    <PageLayout title="Speech Ballot" adminSection="speech">
      <BackLink to="speech" label="Speech" />
      <Card padding="md" xstyle={styles.summaryCard}>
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
        <dl {...stylex.props(styles.details)}>
          {criteria.map(({ key, label }) => (
            <div key={key} {...stylex.props(styles.detailRow)}>
              <dt>{label}</dt>
              <dd>{ballot[key] || '—'} / 5</dd>
            </div>
          ))}
        </dl>
        <Heading variant="card">Feedback</Heading>
        <p {...stylex.props(styles.missingBallot)}>{ballot.notes || 'No feedback yet.'}</p>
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
  const students = users.filter(
    (u) =>
      u.role === 'student' && u.id !== userId && (!u.archived || draft.speakers.includes(u.id)),
  );
  const event = draft.event ? SPEECH_EVENTS[draft.event] : null;
  const criteria = draft.event ? speechCriteria(draft.event) : [];
  function update(patch: Partial<SpeechDraft>): void {
    const next = {
      ...draft,
      ...patch,
    };
    setDraft(next);
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          id: local.id,
          draft: next,
        }),
      );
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
      await saveSpeechBallot({
        id: local.id,
        judgeId: userId,
        draft,
        submit,
      });
      try {
        localStorage.removeItem(storageKey);
      } catch {
        /* The server copy is saved. */
      }
      if (submit) navigate('speech');
      else if (!initial) navigate(`speech/${local.id}`);
      else setMessage('Draft saved. Only you and club admins can see it.');
    } catch (err) {
      setError(errorMessage(err, 'Could not save speech ballot. Your entries are still here.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <PageLayout title="Judge a speech" adminSection="speech">
      <BackLink to="speech" label="Speech" />
      <div {...stylex.props(styles.container)}>
        <Heading variant="page">Judge a speech</Heading>
        <Muted>Start with a blank ballot. No scheduled speech needed.</Muted>
      </div>
      <form
        {...stylex.props(styles.form)}
        onSubmit={(e) => {
          e.preventDefault();
          void save(true);
        }}
      >
        <fieldset disabled={busy} {...stylex.props(styles.fields)}>
          <Card padding="md" xstyle={styles.eventCard}>
            <label {...stylex.props(styles.eventLabel)}>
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
            <label {...stylex.props(styles.eventLabel)}>
              Speech date
              <Input
                type="date"
                value={draft.date}
                onChange={(e) =>
                  update({
                    date: e.target.value,
                  })
                }
              />
            </label>
            {Array.from(
              {
                length: draft.event === 'duo' ? 2 : 1,
              },
              (_, index) => (
                <div key={index} {...stylex.props(styles.studentField)}>
                  <label htmlFor={`speech-student-${index}`} {...stylex.props(styles.studentLabel)}>
                    {draft.event === 'duo' ? `Student ${index + 1}` : 'Student'}
                  </label>
                  <UserPicker
                    optionsLabel="Students"
                    id={`speech-student-${index}`}
                    value={draft.speakers[index] ?? ''}
                    users={students.filter(
                      (student) =>
                        !draft.speakers.some((id, i) => i !== index && id === student.id),
                    )}
                    onChange={(id) => {
                      const speakers = [...draft.speakers];
                      speakers[index] = id;
                      update({
                        speakers,
                      });
                    }}
                  />
                </div>
              ),
            )}
            <FieldLabel label="Speech title or drawn topic" optional xstyle={styles.titleField}>
              <Input
                maxLength={500}
                value={draft.title}
                onChange={(e) =>
                  update({
                    title: e.target.value,
                  })
                }
              />
            </FieldLabel>
          </Card>
          <Card padding="md" tone="inset" xstyle={styles.details}>
            <Heading variant="card">NCFCA judging guidance</Heading>
            <Muted>
              Give specific encouragement and one or two useful next steps. Evaluate what you heard
              and saw; judge independently. Refer rules or integrity concerns to club leadership.
            </Muted>
            <Muted>
              Rank reflects your overall judgment, rather than a calculated score total. Leave it
              blank when giving individual practice feedback.
            </Muted>
            <div {...stylex.props(styles.rubricHeader)}>
              <a
                {...stylex.props(styles.judgeGuideLink)}
                href="https://ncfca.org/judge/speech/judge-prep/"
                target="_blank"
                rel="noreferrer"
              >
                NCFCA judge guide ↗
              </a>
              {draft.event && (
                <a
                  {...stylex.props(styles.judgeGuideLink)}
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
            <section {...stylex.props(styles.details)} aria-label="Speech rubric">
              <div>
                <Heading>Speech rubric</Heading>
                <Muted>
                  2026–27 NCFCA criteria · Ratings are optional. Choose 1–5 for any you wish to
                  score.
                </Muted>
              </div>
              {criteria.map(({ key, label, guidance }) => (
                <Card key={key} padding="md">
                  <fieldset>
                    <legend {...stylex.props(styles.studentLabel)}>{label}</legend>
                    <Muted xstyle={styles.rubricDescription}>{guidance}</Muted>
                    <div {...stylex.props(styles.ratingOptions)}>
                      {SPEECH_SCALE.map((level, index) => (
                        <label
                          key={level}
                          {...stylex.props(
                            styles.ratingOption,
                            draft[key] === index + 1
                              ? styles.selectedRating
                              : styles.unselectedRating,
                          )}
                        >
                          <Input
                            xstyle={styles.radioInput}
                            type="radio"
                            name={key}
                            value={index + 1}
                            checked={draft[key] === index + 1}
                            onChange={() =>
                              update({
                                [key]: index + 1,
                              })
                            }
                          />
                          <span {...stylex.props(styles.ratingValue)}>{index + 1}</span>
                          <span {...stylex.props(styles.ratingDescription)}>{level}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </Card>
              ))}
            </section>
          )}
          <Card padding="md" xstyle={styles.summaryCard}>
            <Heading variant="card">Time & feedback</Heading>
            <div {...stylex.props(styles.eventCard)}>
              <FieldLabel
                label="Speech time"
                optional
                hint="Minutes:seconds, as announced."
                xstyle={styles.timeField}
              >
                <Input
                  placeholder="6:30"
                  inputMode="text"
                  maxLength={8}
                  value={draft.duration}
                  onChange={(e) =>
                    update({
                      duration: e.target.value,
                    })
                  }
                />
              </FieldLabel>
              <FieldLabel
                label="Rank"
                optional
                hint="among speeches you judged"
                xstyle={styles.timeField}
              >
                <Select
                  value={draft.rank}
                  onChange={(e) =>
                    update({
                      rank: Number(e.target.value),
                    })
                  }
                >
                  <option value={0}>Individual practice — no rank</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Select>
              </FieldLabel>
            </div>
            <label {...stylex.props(styles.timerIssueLabel)}>
              <Input
                type="checkbox"
                xstyle={styles.timerIssueCheckbox}
                checked={draft.timer_issue}
                onChange={(e) =>
                  update({
                    timer_issue: e.target.checked,
                  })
                }
              />
              Timer issue (only if reported by the head judge)
            </label>
            <label {...stylex.props(styles.timerIssueLabel)}>
              <Input
                type="checkbox"
                xstyle={styles.timerIssueCheckbox}
                checked={draft.script_used}
                onChange={(e) =>
                  update({
                    script_used: e.target.checked,
                  })
                }
              />
              Script used
            </label>
            <label {...stylex.props(styles.eventLabel)}>
              Feedback
              <Textarea
                rows={4}
                maxLength={10000}
                placeholder="What worked well? What could the student try next time?"
                value={draft.notes}
                onChange={(e) =>
                  update({
                    notes: e.target.value,
                  })
                }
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
          <div {...stylex.props(styles.actions)}>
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

const styles = stylex.create({
  summaryCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 4)',
  },
  details: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 3)',
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    borderColor: colors.border,
    paddingBottom: 'calc(var(--spacing) * 2)',
  },
  missingBallot: {
    whiteSpace: 'pre-wrap',
  },
  container: {
    marginBottom: 'calc(var(--spacing) * 5)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 5)',
  },
  fields: {
    display: 'flex',
    minWidth: 'calc(var(--spacing) * 0)',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 5)',
  },
  eventCard: {
    display: 'grid',
    gap: 'calc(var(--spacing) * 4)',
    gridTemplateColumns: {
      default: null,
      '@media (width >= 40rem)': 'repeat(2, minmax(0, 1fr))',
    },
  },
  eventLabel: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 1)',
    fontWeight: 'var(--font-weight-semibold)',
  },
  studentField: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 1)',
  },
  studentLabel: {
    fontWeight: 'var(--font-weight-semibold)',
  },
  titleField: {
    gridColumn: {
      default: null,
      '@media (width >= 40rem)': 'span 2 / span 2',
    },
  },
  rubricHeader: {
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: 'calc(var(--spacing) * 5)',
    rowGap: 'calc(var(--spacing) * 2)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
  },
  judgeGuideLink: {
    color: 'var(--color-nf-accent)',
    textDecorationLine: 'underline',
  },
  rubricDescription: {
    marginTop: 'calc(var(--spacing) * 1)',
    marginBottom: 'calc(var(--spacing) * 3)',
  },
  ratingOptions: {
    display: 'grid',
    gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
    gap: {
      default: 'calc(var(--spacing) * 1)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 2)',
    },
  },
  selectedRating: {
    borderColor: 'var(--color-nf-accent)',
    backgroundColor: colors.surfaceHover,
  },
  unselectedRating: {
    borderColor: colors.border,
  },
  ratingOption: {
    display: 'flex',
    cursor: 'pointer',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 'calc(var(--spacing) * 1)',
    borderRadius: 'var(--radius-lg)',
    borderStyle: 'solid',
    borderWidth: '2px',
    paddingLeft: 'calc(var(--spacing) * 1)',
    paddingRight: 'calc(var(--spacing) * 1)',
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
    textAlign: 'center',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
  },
  radioInput: {
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(var(--spacing) * 4)',
    flexShrink: 0,
    padding: 'calc(var(--spacing) * 0)',
    accentColor: 'var(--color-nf-accent)',
  },
  ratingValue: {
    fontSize: 'var(--text-base)',
    lineHeight: 'var(--style-leading, var(--text-base--line-height))',
    fontWeight: 'var(--font-weight-bold)',
  },
  ratingDescription: {
    fontSize: {
      default: '10px',
      '@media (width >= 40rem)': 'var(--text-xs)',
    },
    lineHeight: {
      default: null,
      '@media (width >= 40rem)': 'var(--style-leading, var(--text-xs--line-height))',
    },
  },
  timeField: {
    color: colors.textLabel,
  },
  timerIssueLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 'calc(var(--spacing) * 2)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
  },
  timerIssueCheckbox: {
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(var(--spacing) * 4)',
    flexShrink: 0,
    padding: 'calc(var(--spacing) * 0)',
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'calc(var(--spacing) * 3)',
  },
});
