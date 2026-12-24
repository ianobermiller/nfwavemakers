import * as stylex from '@stylexjs/stylex';
import { colors } from '../colors.stylex.ts';
import { useEffect } from 'react';
import { deleteLesson } from '../../ballots/data/lessons.ts';
import { useLessons } from '../../ballots/hooks/data.ts';
import { useAppUser } from '../../ballots/hooks/auth.tsx';
import { Muted } from '../../ballots/components/ui/Muted.tsx';
import { navigate } from '../hooks/useHashRoute.ts';
import { PageHero } from './PageHero.tsx';
import { SiteLayout } from './SiteLayout.tsx';

export function LessonsIndex(): React.JSX.Element {
  const lessonsLive = useLessons();
  const user = useAppUser();
  useEffect(() => {
    document.title = 'Lessons — North Florida Wavemakers';
  }, []);
  const lessons = lessonsLive.read();
  const isAdmin = user?.role === 'admin';
  async function handleDelete(id: string, title: string): Promise<void> {
    if (!window.confirm(`Delete “${title}”? This cannot be undone.`)) return;
    await deleteLesson(id);
  }
  return (
    <SiteLayout current="lessons">
      <PageHero lead="Topics and homework from club." leadStyle={styles.heroLead} title="Lessons">
        {isAdmin && (
          <p {...stylex.props(styles.editorActions)}>
            <a
              href="/lessons/new"
              {...stylex.props(styles.newLessonLink)}
              onClick={(event) => {
                event.preventDefault();
                navigate('lessons/new');
              }}
            >
              + New lesson
            </a>
          </p>
        )}
      </PageHero>

      <section {...stylex.props(styles.contentSection)}>
        <div {...stylex.props(styles.container)}>
          {lessons.length === 0 && <Muted>No lessons published yet.</Muted>}
          {lessons.length > 0 && (
            <>
              {[...new Set(lessons.map((lesson) => lesson.year))].map((year) => {
                const forYear = lessons.filter((lesson) => lesson.year === year);
                const seasonLabel = `${year}–${String(year + 1).slice(2)}`;
                return (
                  <div key={year} {...stylex.props(styles.yearGroup)}>
                    <h2 {...stylex.props(styles.yearHeading)}>{seasonLabel}</h2>
                    <div {...stylex.props(styles.lessonList)}>
                      {forYear.map((lesson) => (
                        <div key={lesson.id} {...stylex.props(styles.lessonRow)}>
                          <a
                            {...stylex.props(styles.lessonLink)}
                            href={`/lessons/${lesson.slug}`}
                            onClick={(event) => {
                              event.preventDefault();
                              navigate(`lessons/${lesson.slug}`);
                            }}
                          >
                            <span {...stylex.props(styles.lessonNumber)}>
                              Lesson {lesson.number} ·{' '}
                              {new Date(lesson.date + 'T12:00:00').toLocaleDateString('en-US', {
                                month: 'long',
                                day: 'numeric',
                                year: 'numeric',
                              })}
                            </span>
                            <span {...stylex.props(styles.lessonTitle)}>{lesson.title}</span>
                          </a>
                          {isAdmin && (
                            <div {...stylex.props(styles.lessonActions)}>
                              <button
                                {...stylex.props(styles.editButton)}
                                onClick={() => navigate(`lessons/edit/${lesson.id}`)}
                                type="button"
                              >
                                Edit
                              </button>
                              <button
                                aria-label={`Delete ${lesson.title}`}
                                {...stylex.props(styles.deleteButton)}
                                onClick={() => void handleDelete(lesson.id, lesson.title)}
                                type="button"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </section>
    </SiteLayout>
  );
}

const styles = stylex.create({
  heroLead: {
    textWrap: 'balance',
  },
  editorActions: {
    marginTop: 'calc(var(--spacing) * 4)',
  },
  newLessonLink: {
    display: 'inline-flex',
    cursor: 'pointer',
    borderRadius: 'var(--radius-lg)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: 'color-mix(in oklab, var(--color-white) 40%, transparent)',
    backgroundColor: {
      default: 'color-mix(in oklab, var(--color-white) 10%, transparent)',
      '@media (hover: hover)': {
        default: null,
        ':hover': 'color-mix(in oklab, var(--color-white) 20%, transparent)',
      },
    },
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 1.5)',
    paddingBottom: 'calc(var(--spacing) * 1.5)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--color-white)',
    textDecorationLine: {
      default: 'none',
      '@media (hover: hover)': {
        default: null,
        ':hover': 'none',
      },
    },
  },
  contentSection: {
    paddingLeft: 'calc(var(--spacing) * 5)',
    paddingRight: 'calc(var(--spacing) * 5)',
    paddingTop: 'calc(var(--spacing) * 16)',
    paddingBottom: 'calc(var(--spacing) * 16)',
  },
  container: {
    marginLeft: 'auto',
    marginRight: 'auto',
    maxWidth: 'var(--container-5xl)',
  },
  yearGroup: {
    marginBottom: {
      default: 'calc(var(--spacing) * 10)',
      ':last-child': 'calc(var(--spacing) * 0)',
    },
  },
  yearHeading: {
    marginBottom: 'calc(var(--spacing) * 6)',
    fontSize: 'var(--text-3xl)',
    lineHeight: 'var(--style-leading, var(--text-3xl--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.heading,
  },
  lessonList: {
    display: 'grid',
    maxWidth: 'var(--container-3xl)',
    gap: 'calc(var(--spacing) * 3)',
  },
  lessonRow: {
    display: 'flex',
    alignItems: 'stretch',
    gap: 'calc(var(--spacing) * 2)',
    borderRadius: 'var(--radius-lg)',
    borderLeftStyle: 'solid',
    borderLeftWidth: '4px',
    borderColor: 'var(--color-nf-accent)',
    backgroundColor: colors.surface,
    '--style-shadow':
      '0 1px 3px 0 var(--style-shadow-color, rgb(0 0 0 / 0.1)), 0 1px 2px -1px var(--style-shadow-color, rgb(0 0 0 / 0.1))',
    boxShadow:
      'var(--style-inset-shadow), var(--style-inset-ring-shadow), var(--style-ring-offset-shadow), var(--style-ring-shadow), var(--style-shadow)',
  },
  lessonLink: {
    minWidth: 'calc(var(--spacing) * 0)',
    flex: '1',
    paddingLeft: 'calc(var(--spacing) * 5)',
    paddingRight: 'calc(var(--spacing) * 5)',
    paddingTop: 'calc(var(--spacing) * 4)',
    paddingBottom: 'calc(var(--spacing) * 4)',
    textDecorationLine: {
      default: 'none',
      '@media (hover: hover)': {
        default: null,
        ':hover': 'none',
      },
    },
  },
  lessonNumber: {
    display: 'block',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    letterSpacing: 'var(--tracking-wide)',
    color: 'var(--color-nf-blue-mid)',
    textTransform: 'uppercase',
  },
  lessonTitle: {
    marginTop: 'calc(var(--spacing) * 1)',
    display: 'block',
    fontSize: 'var(--text-lg)',
    lineHeight: 'var(--style-leading, var(--text-lg--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.heading,
  },
  lessonActions: {
    display: 'flex',
    flexShrink: 0,
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 'calc(var(--spacing) * 1)',
    borderLeftStyle: 'solid',
    borderLeftWidth: '1px',
    borderColor: colors.surfaceHover,
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
  },
  editButton: {
    cursor: 'pointer',
    borderStyle: 'none',
    backgroundColor: 'transparent',
    paddingLeft: 'calc(var(--spacing) * 2)',
    paddingRight: 'calc(var(--spacing) * 2)',
    paddingTop: 'calc(var(--spacing) * 1)',
    paddingBottom: 'calc(var(--spacing) * 1)',
    textAlign: 'left',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: {
      default: 'var(--color-nf-blue-mid)',
      '@media (hover: hover)': {
        default: null,
        ':hover': 'var(--color-nf-blue)',
      },
      '@media (prefers-color-scheme: dark)': {
        default: null,
        '@media (hover: hover)': {
          default: null,
          ':hover': 'var(--color-sky-300)',
        },
      },
    },
    transitionProperty:
      'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --style-gradient-from, --style-gradient-via, --style-gradient-to',
    transitionTimingFunction: 'var(--style-ease, var(--default-transition-timing-function))',
    transitionDuration: 'var(--style-duration, var(--default-transition-duration))',
  },
  deleteButton: {
    cursor: 'pointer',
    borderStyle: 'none',
    backgroundColor: 'transparent',
    paddingLeft: 'calc(var(--spacing) * 2)',
    paddingRight: 'calc(var(--spacing) * 2)',
    paddingTop: 'calc(var(--spacing) * 1)',
    paddingBottom: 'calc(var(--spacing) * 1)',
    textAlign: 'left',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    fontWeight: 'var(--font-weight-medium)',
    color: {
      default: 'var(--color-red-500)',
      '@media (hover: hover)': {
        default: null,
        ':hover': 'var(--color-red-700)',
      },
      '@media (prefers-color-scheme: dark)': {
        default: 'var(--color-red-400)',
        '@media (hover: hover)': {
          default: null,
          ':hover': 'var(--color-red-200)',
        },
      },
    },
    transitionProperty:
      'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --style-gradient-from, --style-gradient-via, --style-gradient-to',
    transitionTimingFunction: 'var(--style-ease, var(--default-transition-timing-function))',
    transitionDuration: 'var(--style-duration, var(--default-transition-duration))',
  },
});
