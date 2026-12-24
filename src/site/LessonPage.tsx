import { lessonMarkupStyles } from './lessonMarkupStyles.ts';
import { colors } from '../colors.stylex.ts';
import * as stylex from '@stylexjs/stylex';
import { DelayedLoader } from '../DelayedLoader.tsx';
import { Component, Suspense, useEffect, type ReactNode } from 'react';
import { adjacentLessons } from '../../ballots/data/lessons.ts';
import { useAppUser } from '../../ballots/hooks/auth.tsx';
import { useLessonBySlug, useLessons } from '../../ballots/hooks/data.ts';
import type { Lesson, LessonMetadata } from '../../ballots/data/model.ts';
import { clearLiveErrors } from '../../ballots/lib/liveQuery.ts';
import { navigate } from '../hooks/useHashRoute.ts';
import { PageHero } from './PageHero.tsx';
import { renderLessonMarkdown } from './renderLessonMarkdown.ts';
import { SiteLayout } from './SiteLayout.tsx';

interface Props {
  year: string;
  number: string;
}

export function LessonPage({ year, number }: Props): React.JSX.Element {
  const lessonLive = useLessonBySlug(year, number);
  const lesson = lessonLive.read();
  if (lesson === null) return <MissingLesson />;
  return <LoadedLesson lesson={lesson} />;
}

function MissingLesson(): React.JSX.Element {
  return (
    <SiteLayout current="lessons">
      <PageHero title="Lesson not found">
        <p {...stylex.props(styles.missingLessonActions)}>
          <a
            href="/lessons"
            {...stylex.props(styles.backToLessonsLink)}
            onClick={(event) => {
              event.preventDefault();
              navigate('lessons');
            }}
          >
            Back to all lessons
          </a>
        </p>
      </PageHero>
    </SiteLayout>
  );
}

function LoadedLesson({ lesson }: { lesson: Lesson }): React.JSX.Element {
  const user = useAppUser();
  const isAdmin = user?.role === 'admin';
  useEffect(() => {
    document.title = `Lesson ${lesson.number}: ${lesson.title} — North Florida Wavemakers`;
  }, [lesson]);
  const body = renderLessonMarkdown(lesson.body, lessonMarkupStyles());
  const seasonLabel = `${lesson.year}–${String(lesson.year + 1).slice(2)}`;
  const dateLabel = new Date(lesson.date + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  return (
    <SiteLayout current="lessons">
      <PageHero
        eyebrow={
          <p {...stylex.props(styles.lessonMetadata)}>
            <a
              href="/lessons"
              {...stylex.props(styles.lessonsBreadcrumb)}
              onClick={(event) => {
                event.preventDefault();
                navigate('lessons');
              }}
            >
              Lessons
            </a>{' '}
            · {seasonLabel}
          </p>
        }
        lead={`Lesson ${lesson.number} · ${dateLabel}`}
        leadStyle={styles.missingLessonActions}
        title={lesson.title}
      >
        {isAdmin && (
          <p {...stylex.props(styles.editorActions)}>
            <a
              href={`/lessons/edit/${lesson.id}`}
              {...stylex.props(styles.editLessonLink)}
              onClick={(event) => {
                event.preventDefault();
                navigate(`lessons/edit/${lesson.id}`);
              }}
            >
              Edit lesson
            </a>
          </p>
        )}
      </PageHero>

      <section {...stylex.props(styles.contentSection)}>
        <div {...stylex.props(styles.contentContainer)}>
          <div
            {...stylex.props(styles.article)}
            dangerouslySetInnerHTML={{
              __html: body,
            }}
            data-typography="lesson"
          />
          <LessonNavigationBoundary key={lesson.id}>
            <Suspense fallback={<LessonNavigationLinks pending />}>
              <LessonNavigation lesson={lesson} />
            </Suspense>
          </LessonNavigationBoundary>
        </div>
      </section>
    </SiteLayout>
  );
}

function LessonNavigation({ lesson }: { lesson: LessonMetadata }): React.JSX.Element {
  const lessons = useLessons().read();
  const { prev, next } = adjacentLessons(lessons, lesson);
  return <LessonNavigationLinks prev={prev} next={next} />;
}

function LessonNavigationLinks({
  prev,
  next,
  pending,
  children,
}: {
  prev?: LessonMetadata | undefined;
  next?: LessonMetadata | undefined;
  pending?: boolean;
  children?: ReactNode;
}): React.JSX.Element {
  return (
    <nav {...stylex.props(styles.lessonNavigation)} aria-label="Lesson">
      {prev ? (
        <a
          href={`/lessons/${prev.slug}`}
          {...stylex.props(styles.previousLessonLink)}
          onClick={(event) => {
            event.preventDefault();
            navigate(`lessons/${prev.slug}`);
          }}
        >
          ← Lesson {prev.number}
        </a>
      ) : (
        <span />
      )}
      <a
        href="/lessons"
        {...stylex.props(styles.allLessonsLink)}
        onClick={(event) => {
          event.preventDefault();
          navigate('lessons');
        }}
      >
        All lessons
      </a>
      {next ? (
        <a
          href={`/lessons/${next.slug}`}
          {...stylex.props(styles.nextLessonLink)}
          onClick={(event) => {
            event.preventDefault();
            navigate(`lessons/${next.slug}`);
          }}
        >
          Lesson {next.number} →
        </a>
      ) : (
        <span />
      )}
      {pending && (
        <DelayedLoader>
          <div
            role="status"
            aria-label="Loading lesson navigation"
            aria-busy="true"
            {...stylex.props(styles.navigationLoading)}
          >
            <span {...stylex.props(styles.screenReaderOnly)}>Loading lesson navigation</span>
            <span aria-hidden="true" {...stylex.props(styles.navigationPlaceholder)} />
            <span aria-hidden="true" {...stylex.props(styles.navigationPlaceholder)} />
          </div>
        </DelayedLoader>
      )}
      {children}
    </nav>
  );
}

class LessonNavigationBoundary extends Component<
  {
    children: ReactNode;
  },
  {
    failed: boolean;
  }
> {
  override state = {
    failed: false,
  };
  static getDerivedStateFromError(): {
    failed: boolean;
  } {
    return {
      failed: true,
    };
  }
  private retry = (): void => {
    clearLiveErrors();
    this.setState({
      failed: false,
    });
  };
  override render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <LessonNavigationLinks>
        <div role="alert" {...stylex.props(styles.navigationError)}>
          <p>Couldn’t load lesson navigation.</p>
          <button
            type="button"
            onClick={this.retry}
            {...stylex.props(styles.retryNavigationButton)}
          >
            Retry navigation
          </button>
        </div>
      </LessonNavigationLinks>
    );
  }
}

const styles = stylex.create({
  article: {
    maxWidth: 'var(--container-3xl)',
    fontSize: 'var(--text-base)',
    lineHeight: 'var(--leading-relaxed)',
    '--style-leading': 'var(--leading-relaxed)',
    color: colors.text,
  },
  missingLessonActions: {
    marginTop: 'calc(var(--spacing) * 3)',
  },
  backToLessonsLink: {
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--color-white)',
    textDecorationLine: 'underline',
  },
  lessonMetadata: {
    marginBottom: 'calc(var(--spacing) * 2)',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    letterSpacing: 'var(--tracking-widest)',
    color: 'var(--color-sky-100)',
    textTransform: 'uppercase',
  },
  lessonsBreadcrumb: {
    color: 'var(--color-white)',
    textUnderlineOffset: '2px',
    textDecorationLine: {
      default: null,
      '@media (hover: hover)': {
        default: null,
        ':hover': 'underline',
      },
    },
  },
  editorActions: {
    marginTop: 'calc(var(--spacing) * 4)',
  },
  editLessonLink: {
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
  contentContainer: {
    marginLeft: 'auto',
    marginRight: 'auto',
    maxWidth: 'var(--container-5xl)',
  },
  lessonNavigation: {
    marginTop: 'calc(var(--spacing) * 10)',
    display: 'grid',
    maxWidth: 'var(--container-3xl)',
    gridTemplateColumns: '1fr auto 1fr',
    alignItems: 'center',
    gap: 'calc(var(--spacing) * 4)',
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
    borderColor: colors.borderSubtle,
    paddingTop: 'calc(var(--spacing) * 4)',
    fontWeight: 'var(--font-weight-semibold)',
  },
  previousLessonLink: {
    color: 'var(--color-nf-blue-mid)',
    textDecorationLine: {
      default: 'none',
      '@media (hover: hover)': {
        default: null,
        ':hover': 'underline',
      },
    },
  },
  allLessonsLink: {
    textAlign: 'center',
    color: 'var(--color-nf-blue-mid)',
    textDecorationLine: {
      default: 'none',
      '@media (hover: hover)': {
        default: null,
        ':hover': 'underline',
      },
    },
  },
  nextLessonLink: {
    textAlign: 'right',
    color: 'var(--color-nf-blue-mid)',
    textDecorationLine: {
      default: 'none',
      '@media (hover: hover)': {
        default: null,
        ':hover': 'underline',
      },
    },
  },
  navigationLoading: {
    gridColumn: 'span 3 / span 3',
    display: 'flex',
    animation: {
      default: 'var(--animate-pulse)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    justifyContent: 'space-between',
    gap: 'calc(var(--spacing) * 4)',
  },
  screenReaderOnly: {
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
  navigationPlaceholder: {
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 24)',
    borderRadius: '0.25rem',
    backgroundColor: colors.border,
  },
  navigationError: {
    gridColumn: 'span 3 / span 3',
    textAlign: 'center',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-normal)',
    color: colors.textMuted,
  },
  retryNavigationButton: {
    marginTop: 'calc(var(--spacing) * 2)',
    cursor: 'pointer',
    borderStyle: 'none',
    backgroundColor: 'transparent',
    color: colors.link,
    textDecorationLine: 'underline',
  },
});
