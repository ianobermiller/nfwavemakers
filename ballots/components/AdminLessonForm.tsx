import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import { useState } from 'react';
import { errorMessage } from '../data/pocketbase.ts';
import { saveLesson } from '../data/lessons.ts';
import type { Lesson } from '../data/model.ts';
import { useLesson } from '../hooks/data.ts';
import { navigate } from '@/hooks/useHashRoute.ts';
import { SiteLayout } from '@/site/SiteLayout.tsx';
import { BackLink } from './BackLink.tsx';
import { Input } from './ui/Input.tsx';
import { Textarea } from './ui/Textarea.tsx';

interface LessonForm {
  year: string;
  number: string;
  title: string;
  date: string;
  body: string;
}

function makeEmpty(): LessonForm {
  const now = new Date();
  const seasonYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  return {
    year: String(seasonYear),
    number: '',
    title: '',
    date: '',
    body: '',
  };
}

function lessonToForm(lesson: Lesson): LessonForm {
  return {
    year: String(lesson.year),
    number: String(lesson.number),
    title: lesson.title,
    date: lesson.date,
    body: lesson.body,
  };
}

interface Props {
  lessonId?: string | undefined;
}

export function AdminLessonForm({ lessonId }: Props): React.JSX.Element {
  const lesson = useLesson(lessonId).read();
  if (lessonId && lesson === null) {
    return (
      <LessonFormShell>
        <BackLink to="lessons" label="Lessons" />
        <p {...stylex.props(styles.missingLesson)}>Lesson not found.</p>
      </LessonFormShell>
    );
  }
  const initial = lessonId && lesson ? lessonToForm(lesson) : makeEmpty();
  return <AdminLessonFormEditor key={lessonId ?? 'new'} lessonId={lessonId} initial={initial} />;
}

function LessonFormShell({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <SiteLayout current="lessons">
      <div {...stylex.props(styles.formContainer)}>{children}</div>
    </SiteLayout>
  );
}

function AdminLessonFormEditor({
  lessonId,
  initial,
}: {
  lessonId?: string | undefined;
  initial: LessonForm;
}): React.JSX.Element {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  function update(field: keyof LessonForm, value: string): void {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }
  async function submit(): Promise<void> {
    const year = Number(form.year);
    const number = Number(form.number);
    if (!Number.isFinite(year) || !Number.isFinite(number) || number < 1) {
      setError('Year and lesson number are required.');
      return;
    }
    if (!form.title.trim() || !form.date || !form.body.trim()) {
      setError('Title, date, and body are required.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.date)) {
      setError('Date must be YYYY-MM-DD.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await saveLesson({
        ...(lessonId
          ? {
              id: lessonId,
            }
          : {}),
        year,
        number,
        title: form.title,
        date: form.date,
        body: form.body,
      });
      navigate('lessons');
    } catch (err: unknown) {
      setError(errorMessage(err, 'Could not save the lesson'));
      setSaving(false);
    }
  }
  return (
    <LessonFormShell>
      <BackLink to="lessons" label="Lessons" />
      <div {...stylex.props(styles.pageHeader)}>
        <h1 {...stylex.props(styles.pageTitle)}>{lessonId ? 'Edit lesson' : 'New lesson'}</h1>
      </div>

      <form
        {...stylex.props(styles.form)}
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <div {...stylex.props(styles.metadataGrid)}>
          <div>
            <label htmlFor="lesson-year">Season year</label>
            <Input
              id="lesson-year"
              inputMode="numeric"
              onChange={(event) => update('year', event.target.value)}
              required
              value={form.year}
            />
          </div>
          <div>
            <label htmlFor="lesson-number">Number</label>
            <Input
              id="lesson-number"
              inputMode="numeric"
              onChange={(event) => update('number', event.target.value)}
              required
              value={form.number}
            />
          </div>
          <div {...stylex.props(styles.editorField)}>
            <label htmlFor="lesson-date">Date</label>
            <Input
              id="lesson-date"
              onChange={(event) => update('date', event.target.value)}
              placeholder="YYYY-MM-DD"
              required
              type="date"
              value={form.date}
            />
          </div>
        </div>

        <div>
          <label htmlFor="lesson-title">Title</label>
          <Input
            id="lesson-title"
            onChange={(event) => update('title', event.target.value)}
            required
            value={form.title}
          />
        </div>

        <div>
          <label htmlFor="lesson-body">Body (markdown)</label>
          <Textarea
            xstyle={styles.markdownEditor}
            id="lesson-body"
            onChange={(event) => update('body', event.target.value)}
            required
            spellCheck
            value={form.body}
          />
          <p {...stylex.props(styles.markdownHint)}>
            Use <code>### Speech: …</code> and <code>### Debate: …</code> for section badges.
            Headings that include “homework” get the homework callout.
          </p>
        </div>

        {error && (
          <p {...stylex.props(styles.missingLesson)} role="alert">
            {error}
          </p>
        )}

        <button {...stylex.props(styles.saveButton)} disabled={saving} type="submit">
          {saving ? 'Saving…' : 'Save lesson'}
        </button>
      </form>
    </LessonFormShell>
  );
}

const styles = stylex.create({
  missingLesson: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: 'var(--color-red-600)',
  },
  formContainer: {
    marginLeft: 'auto',
    marginRight: 'auto',
    width: '100%',
    maxWidth: 'var(--container-4xl)',
    flex: '1',
    paddingLeft: {
      default: 'calc(var(--spacing) * 3)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 4)',
    },
    paddingRight: {
      default: 'calc(var(--spacing) * 3)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 4)',
    },
    paddingTop: {
      default: 'calc(var(--spacing) * 5)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 6)',
    },
    paddingBottom: {
      default: 'calc(var(--spacing) * 12)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 6)',
    },
  },
  pageHeader: {
    marginBottom: 'calc(var(--spacing) * 4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'calc(var(--spacing) * 3)',
  },
  pageTitle: {
    fontSize: 'var(--text-lg)',
    lineHeight: 'var(--style-leading, var(--text-lg--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.text,
  },
  form: {
    display: 'flex',
    maxWidth: 'var(--container-3xl)',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 4)',
  },
  metadataGrid: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'repeat(2, minmax(0, 1fr))',
      '@media (width >= 40rem)': 'repeat(4, minmax(0, 1fr))',
    },
    gap: 'calc(var(--spacing) * 3)',
  },
  editorField: {
    gridColumn: 'span 2 / span 2',
  },
  markdownEditor: {
    minHeight: 'calc(var(--spacing) * 80)',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--leading-relaxed)',
    '--style-leading': 'var(--leading-relaxed)',
  },
  markdownHint: {
    marginTop: 'calc(var(--spacing) * 1.5)',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    color: colors.textMuted,
  },
  saveButton: {
    cursor: {
      default: 'pointer',
      ':disabled': 'not-allowed',
    },
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'none',
    backgroundColor: {
      default: colors.brand,
      '@media (hover: hover)': {
        default: null,
        ':enabled:hover': 'var(--color-nf-blue-mid)',
      },
    },
    paddingLeft: 'calc(var(--spacing) * 4)',
    paddingRight: 'calc(var(--spacing) * 4)',
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--color-white)',
    transitionProperty:
      'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --style-gradient-from, --style-gradient-via, --style-gradient-to',
    transitionTimingFunction: 'var(--style-ease, var(--default-transition-timing-function))',
    transitionDuration: 'var(--style-duration, var(--default-transition-duration))',
    opacity: {
      default: null,
      ':disabled': '50%',
    },
  },
});
