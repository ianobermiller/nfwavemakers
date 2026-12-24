import * as stylex from '@stylexjs/stylex';
import { colors } from './colors.stylex.ts';
import { useAppUser } from '../ballots/hooks/auth.tsx';
import { TableSkeleton } from './TableSkeleton.tsx';
import { DelayedLoader } from './DelayedLoader.tsx';

type SkeletonKind =
  | 'dashboard'
  | 'detail'
  | 'list'
  | 'lessons'
  | 'lesson'
  | 'public'
  | 'profile'
  | 'form'
  | 'editor';
function skeletonKind(path: string): SkeletonKind {
  const [segment, param = ''] = path.split('/');
  if (segment === 'about' || segment === 'schedule' || segment === 'join') return 'public';
  if (segment === 'profile') return 'profile';
  if (segment === 'lessons' && (param === 'new' || param === 'edit')) return 'editor';
  if (segment === 'speech' && param) return param === 'new' ? 'form' : 'detail';
  if (segment === 'lessons' && !param) return 'lessons';
  if (segment === 'lessons') return 'lesson';
  if (segment === 'admin' && param) return 'form';
  if (segment === 'admin' || segment === 'admin-ballots' || segment === 'admin-users')
    return 'list';
  if (segment === 'ballot' || segment === 'debate' || segment === 'judge') {
    return 'detail';
  }
  return 'dashboard';
}

function Block({
  xstyle,
  tone = 'slate',
}: {
  xstyle?: stylex.StyleXStyles;
  tone?: 'slate' | 'on-blue';
}): React.JSX.Element {
  const color = tone === 'on-blue' ? styles.onHero : styles.neutral;
  return <div {...stylex.props(styles.block, color, xstyle)} />;
}

function Card({ children }: { children: React.ReactNode }): React.JSX.Element {
  return <div {...stylex.props(styles.card)}>{children}</div>;
}

function DashboardSkeleton({
  path,
  student,
}: {
  path: string;
  student: boolean;
}): React.JSX.Element {
  if (path === 'speech')
    return (
      <div>
        <div {...stylex.props(styles.speechHeader)}>
          <Block xstyle={styles.speechTitle} />
          <Block xstyle={styles.speechAction} />
        </div>
        <TableSkeleton layout="speech" />
      </div>
    );
  return (
    <div {...stylex.props(styles.dashboardSections)}>
      <section>
        <Block xstyle={styles.upcomingHeading} />
        <TableSkeleton layout="debates" />
      </section>
      <section>
        <Block xstyle={styles.historyHeading} />
        <TableSkeleton layout={student ? 'feedback' : 'debates'} />
      </section>
    </div>
  );
}

function DetailSkeleton(): React.JSX.Element {
  return (
    <div>
      <Block xstyle={styles.detailTitle} />
      <Block xstyle={styles.detailSubtitle} />
      <Card>
        <Block xstyle={styles.cardHeading} />
        <Block xstyle={styles.cardBody} />
        <Block xstyle={styles.cardFooter} />
      </Card>
      <div {...stylex.props(styles.detailColumns)}>
        <Card>
          <Block xstyle={styles.speakerHeading} />
          <Block xstyle={styles.speakerName} />
          <Block xstyle={styles.speakerScore} />
          <Block xstyle={styles.speakerNotes} />
        </Card>
        <Card>
          <Block xstyle={styles.decisionHeading} />
          <Block xstyle={styles.speakerName} />
          <Block xstyle={styles.decisionBody} />
        </Card>
      </div>
    </div>
  );
}

function ListSkeleton({ path }: { path: string }): React.JSX.Element {
  const ballots = path === 'admin-ballots';
  const users = path === 'admin-users';
  return (
    <div>
      <div {...stylex.props(styles.listHeader)}>
        <Block xstyle={styles.listTitle} />
        {!ballots && (
          <Block xstyle={users ? styles.createUsersAction : styles.createDebateAction} />
        )}
      </div>
      {(ballots || users) && (
        <div {...stylex.props(styles.filters)}>
          <Block xstyle={users ? styles.userSearch : styles.userFilter} />
          <Block xstyle={styles.filterAction} />
        </div>
      )}
      <TableSkeleton layout={ballots ? 'speech' : users ? 'users' : 'manage'} />
    </div>
  );
}

function FormSkeleton({ profile = false }: { profile?: boolean }): React.JSX.Element {
  return (
    <div {...stylex.props(profile ? [styles.profileForm] : null)}>
      {profile && <Block xstyle={[styles.formItem, styles.avatar]} />}
      <Block xstyle={[styles.formItem, styles.pageTitle]} />
      <div {...stylex.props(styles.formItem, profile ? null : styles.formCard)}>
        <div {...stylex.props(styles.formItem, profile ? null : styles.fieldStack)}>
          {Array.from(
            {
              length: profile ? 4 : 6,
            },
            (_, index) => (
              <div {...stylex.props(styles.formItem)} key={index}>
                <Block xstyle={styles.fieldLabel} />
                <Block xstyle={styles.fieldInput} />
              </div>
            ),
          )}
        </div>
        <Block xstyle={[styles.formItem, styles.submitAction]} />
      </div>
    </div>
  );
}

function EditorSkeleton(): React.JSX.Element {
  return (
    <div {...stylex.props(styles.editorForm)}>
      <Block xstyle={[styles.formItem, styles.listTitle]} />
      <div {...stylex.props(styles.formItem, styles.metadataGrid)}>
        {Array.from(
          {
            length: 4,
          },
          (_, index) => (
            <div key={index}>
              <Block xstyle={styles.metadataLabel} />
              <Block xstyle={styles.fieldInput} />
            </div>
          ),
        )}
      </div>
      <Block xstyle={[styles.formItem, styles.editorLabel]} />
      <Block xstyle={[styles.formItem, styles.fieldInput]} />
      <Block xstyle={[styles.formItem, styles.bodyLabel]} />
      <Block xstyle={[styles.formItem, styles.markdownEditor]} />
      <Block xstyle={[styles.formItem, styles.formActions]} />
    </div>
  );
}

function AuthSkeleton(): React.JSX.Element {
  return (
    <div {...stylex.props(styles.authContainer)}>
      <div {...stylex.props(styles.authCard)}>
        <Block xstyle={[styles.formItem, styles.authLogo]} />
        <Block xstyle={[styles.formItem, styles.authTitle]} />
        <Block xstyle={[styles.formItem, styles.authDescription]} />
        <Block xstyle={[styles.formItem, styles.emailLabel]} />
        <Block xstyle={[styles.formItem, styles.fieldInput]} />
        <Block xstyle={[styles.formItem, styles.formActions]} />
        <Block xstyle={[styles.formItem, styles.authFooter]} />
      </div>
    </div>
  );
}

function LessonsSkeleton(): React.JSX.Element {
  return (
    <>
      <div {...stylex.props(styles.hero)}>
        <Block xstyle={styles.heroTitle} tone="on-blue" />
        <Block xstyle={styles.heroLead} tone="on-blue" />
      </div>
      <section {...stylex.props(styles.contentSection)}>
        <div {...stylex.props(styles.lessonCards)}>
          <Card>
            <Block xstyle={styles.cardHeading} />
            <Block xstyle={styles.lessonSummary} />
          </Card>
          <Card>
            <Block xstyle={styles.secondLessonTitle} />
            <Block xstyle={styles.secondLessonSummary} />
          </Card>
          <Card>
            <Block xstyle={styles.thirdLessonTitle} />
            <Block xstyle={styles.thirdLessonSummary} />
          </Card>
        </div>
      </section>
    </>
  );
}

function LessonSkeleton(): React.JSX.Element {
  return (
    <>
      <div {...stylex.props(styles.hero)}>
        <Block xstyle={styles.lessonBreadcrumb} tone="on-blue" />
        <Block xstyle={styles.lessonTitle} tone="on-blue" />
        <Block xstyle={styles.lessonSubtitle} tone="on-blue" />
      </div>
      <section {...stylex.props(styles.contentSection)}>
        <div {...stylex.props(styles.article)}>
          <Block xstyle={styles.authTitle} />
          <Block xstyle={styles.articleLead} />
          <Block xstyle={styles.paragraphHeading} />
          <Block xstyle={styles.paragraphLine} />
          <Block xstyle={styles.paragraphEnd} />
          <Block xstyle={styles.listHeading} />
          <Block xstyle={styles.listLine} />
        </div>
      </section>
    </>
  );
}

function skeletonBody(kind: SkeletonKind, path: string, student: boolean): React.JSX.Element {
  if (kind === 'lessons') return <LessonsSkeleton />;
  if (kind === 'lesson' || kind === 'public') return <LessonSkeleton />;
  if (kind === 'editor') return <EditorSkeleton />;
  if (kind === 'profile') return <FormSkeleton profile />;
  if (kind === 'form') return <FormSkeleton />;
  if (kind === 'detail') return <DetailSkeleton />;
  if (kind === 'list') return <ListSkeleton path={path} />;
  return <DashboardSkeleton path={path} student={student} />;
}

/** Placeholder for a cold load, when there is no previous screen to keep visible. */
export function RouteSkeleton({ path }: { path: string }): React.JSX.Element {
  const user = useAppUser();
  const kind = skeletonKind(path);
  const auth = !user && kind !== 'public';
  const framed = !auth && kind !== 'lessons' && kind !== 'lesson' && kind !== 'public';
  return (
    <DelayedLoader>
      <div
        role="status"
        aria-label="Loading page"
        aria-busy="true"
        {...stylex.props(styles.loadingRegion)}
      >
        <p {...stylex.props(styles.screenReaderOnly)}>Loading page</p>
        <div aria-hidden="true">
          {auth ? (
            <AuthSkeleton />
          ) : framed ? (
            <div {...stylex.props(styles.framedContent)}>
              {kind !== 'editor' && (
                <div {...stylex.props(styles.navigation)}>
                  {Array.from(
                    {
                      length: user?.role === 'admin' ? 5 : 2,
                    },
                    (_, index) => (
                      <div key={index} {...stylex.props(styles.navigationItem)}>
                        <Block xstyle={styles.navigationLabel} />
                      </div>
                    ),
                  )}
                </div>
              )}
              {skeletonBody(kind, path, user?.role === 'student')}
            </div>
          ) : (
            skeletonBody(kind, path, user?.role === 'student')
          )}
        </div>
      </div>
    </DelayedLoader>
  );
}

const styles = stylex.create({
  formItem: {
    marginTop: { default: null, ':not(:last-child)': 0 },
    marginBottom: { default: null, ':not(:last-child)': 'calc(var(--spacing) * 4)' },
  },
  onHero: {
    backgroundColor: 'var(--color-white-a25)',
  },
  neutral: {
    backgroundColor: colors.border,
  },
  block: {
    borderRadius: 'var(--radius-md)',
  },
  card: {
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingLeft: 'calc(var(--spacing) * 4)',
    paddingRight: 'calc(var(--spacing) * 4)',
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
  },
  speechHeader: {
    marginBottom: 'calc(var(--spacing) * 3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  speechTitle: {
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 32)',
  },
  speechAction: {
    height: 'calc(var(--spacing) * 11)',
    width: 'calc(var(--spacing) * 36)',
  },
  dashboardSections: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 6)',
  },
  upcomingHeading: {
    marginBottom: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 40)',
  },
  historyHeading: {
    marginBottom: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 32)',
  },
  detailTitle: {
    marginBottom: 'calc(var(--spacing) * 4)',
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(var(--spacing) * 24)',
  },
  detailSubtitle: {
    marginBottom: 'calc(var(--spacing) * 4)',
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 64)',
  },
  cardHeading: {
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(var(--spacing) * 40)',
  },
  cardBody: {
    marginTop: 'calc(var(--spacing) * 2)',
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(var(--spacing) * 28)',
  },
  cardFooter: {
    marginTop: 'calc(var(--spacing) * 2)',
    height: 'calc(var(--spacing) * 3)',
    width: '100%',
  },
  detailColumns: {
    marginTop: 'calc(var(--spacing) * 6)',
    display: 'grid',
    gridTemplateColumns: {
      default: 'repeat(1, minmax(0, 1fr))',
      '@media (width >= 48rem)': 'repeat(2, minmax(0, 1fr))',
    },
    gap: 'calc(var(--spacing) * 4)',
  },
  speakerHeading: {
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(var(--spacing) * 32)',
  },
  speakerName: {
    marginTop: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 3)',
    width: '100%',
  },
  speakerScore: {
    marginTop: 'calc(var(--spacing) * 2)',
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(5 / 6 * 100%)',
  },
  speakerNotes: {
    marginTop: 'calc(var(--spacing) * 2)',
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(2 / 3 * 100%)',
  },
  decisionHeading: {
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(var(--spacing) * 36)',
  },
  decisionBody: {
    marginTop: 'calc(var(--spacing) * 2)',
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(4 / 5 * 100%)',
  },
  listHeader: {
    marginBottom: 'calc(var(--spacing) * 4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'calc(var(--spacing) * 3)',
  },
  listTitle: {
    height: 'calc(var(--spacing) * 6)',
    width: 'calc(var(--spacing) * 40)',
  },
  createUsersAction: {
    height: 'calc(var(--spacing) * 9)',
    width: 'calc(var(--spacing) * 36)',
  },
  createDebateAction: {
    height: 'calc(var(--spacing) * 9)',
    width: 'calc(var(--spacing) * 20)',
  },
  filters: {
    marginBottom: 'calc(var(--spacing) * 5)',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'calc(var(--spacing) * 4)',
  },
  userSearch: {
    height: 'calc(var(--spacing) * 12)',
    width: 'calc(var(--spacing) * 96)',
    maxWidth: '100%',
  },
  userFilter: {
    height: 'calc(var(--spacing) * 12)',
    width: 'calc(var(--spacing) * 44)',
  },
  filterAction: {
    height: 'calc(var(--spacing) * 12)',
    width: 'calc(var(--spacing) * 64)',
    maxWidth: '100%',
  },
  profileForm: {
    marginLeft: 'auto',
    marginRight: 'auto',
    maxWidth: 'var(--container-sm)',
  },
  avatar: {
    marginLeft: 'auto',
    marginRight: 'auto',
    height: 'calc(var(--spacing) * 16)',
    width: 'calc(var(--spacing) * 16)',
    borderRadius: 'calc(infinity * 1px)',
  },
  pageTitle: {
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 36)',
  },
  formCard: {
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: 'calc(var(--spacing) * 5)',
  },
  fieldStack: {
    display: 'grid',
    gap: 'calc(var(--spacing) * 4)',
    gridTemplateColumns: {
      default: null,
      '@media (width >= 40rem)': 'repeat(2, minmax(0, 1fr))',
    },
  },
  fieldLabel: {
    marginBottom: 'calc(var(--spacing) * 2)',
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(var(--spacing) * 20)',
  },
  fieldInput: {
    height: 'calc(var(--spacing) * 11)',
    width: '100%',
  },
  submitAction: {
    marginTop: 'calc(var(--spacing) * 5)',
    height: 'calc(var(--spacing) * 12)',
    width: '100%',
  },
  editorForm: {
    maxWidth: 'var(--container-3xl)',
  },
  metadataGrid: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'repeat(2, minmax(0, 1fr))',
      '@media (width >= 40rem)': 'repeat(4, minmax(0, 1fr))',
    },
    gap: 'calc(var(--spacing) * 3)',
  },
  metadataLabel: {
    marginBottom: 'calc(var(--spacing) * 2)',
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(var(--spacing) * 16)',
  },
  editorLabel: {
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(var(--spacing) * 20)',
  },
  bodyLabel: {
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(var(--spacing) * 24)',
  },
  markdownEditor: {
    height: 'calc(var(--spacing) * 80)',
    width: '100%',
  },
  formActions: {
    height: 'calc(var(--spacing) * 12)',
    width: '100%',
  },
  authContainer: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingLeft: {
      default: 'calc(var(--spacing) * 4)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 6)',
    },
    paddingRight: {
      default: 'calc(var(--spacing) * 4)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 6)',
    },
    paddingTop: {
      default: 'calc(var(--spacing) * 8)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 16)',
    },
    paddingBottom: {
      default: 'calc(var(--spacing) * 8)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 16)',
    },
  },
  authCard: {
    width: '100%',
    maxWidth: 'var(--container-sm)',
    borderRadius: 'var(--radius-2xl)',
    backgroundColor: colors.surface,
    padding: {
      default: 'calc(var(--spacing) * 5)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 8)',
    },
    '--style-shadow':
      '0 10px 15px -3px var(--style-shadow-color, rgb(0 0 0 / 0.1)), 0 4px 6px -4px var(--style-shadow-color, rgb(0 0 0 / 0.1))',
    boxShadow:
      'var(--style-inset-shadow), var(--style-inset-ring-shadow), var(--style-ring-offset-shadow), var(--style-ring-shadow), var(--style-shadow)',
  },
  authLogo: {
    marginLeft: 'auto',
    marginRight: 'auto',
    height: 'calc(var(--spacing) * 6)',
    width: 'calc(var(--spacing) * 56)',
    maxWidth: '100%',
  },
  authTitle: {
    height: 'calc(var(--spacing) * 4)',
    width: '100%',
  },
  authDescription: {
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(4 / 5 * 100%)',
  },
  emailLabel: {
    marginTop: 'calc(var(--spacing) * 6)',
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(var(--spacing) * 16)',
  },
  authFooter: {
    marginLeft: 'auto',
    marginRight: 'auto',
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(var(--spacing) * 32)',
  },
  hero: {
    backgroundImage:
      'linear-gradient(to bottom right, var(--color-nf-blue), var(--color-nf-blue-mid))',
    paddingLeft: 'calc(var(--spacing) * 5)',
    paddingRight: 'calc(var(--spacing) * 5)',
    paddingTop: 'calc(var(--spacing) * 14)',
    paddingBottom: 'calc(var(--spacing) * 14)',
    textAlign: 'center',
  },
  heroTitle: {
    marginLeft: 'auto',
    marginRight: 'auto',
    height: 'calc(var(--spacing) * 10)',
    width: 'calc(var(--spacing) * 48)',
  },
  heroLead: {
    marginLeft: 'auto',
    marginRight: 'auto',
    marginTop: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(var(--spacing) * 72)',
  },
  contentSection: {
    paddingLeft: 'calc(var(--spacing) * 5)',
    paddingRight: 'calc(var(--spacing) * 5)',
    paddingTop: 'calc(var(--spacing) * 16)',
    paddingBottom: 'calc(var(--spacing) * 16)',
  },
  lessonCards: {
    marginLeft: 'auto',
    marginRight: 'auto',
    display: 'flex',
    maxWidth: 'var(--container-3xl)',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 3)',
  },
  lessonSummary: {
    marginTop: 'calc(var(--spacing) * 2)',
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 64)',
  },
  secondLessonTitle: {
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(var(--spacing) * 36)',
  },
  secondLessonSummary: {
    marginTop: 'calc(var(--spacing) * 2)',
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 56)',
  },
  thirdLessonTitle: {
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(var(--spacing) * 44)',
  },
  thirdLessonSummary: {
    marginTop: 'calc(var(--spacing) * 2)',
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 60)',
  },
  lessonBreadcrumb: {
    marginLeft: 'auto',
    marginRight: 'auto',
    height: 'calc(var(--spacing) * 3)',
    width: 'calc(var(--spacing) * 40)',
  },
  lessonTitle: {
    marginLeft: 'auto',
    marginRight: 'auto',
    marginTop: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 10)',
    width: 'calc(var(--spacing) * 80)',
    maxWidth: '100%',
  },
  lessonSubtitle: {
    marginLeft: 'auto',
    marginRight: 'auto',
    marginTop: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(var(--spacing) * 56)',
  },
  article: {
    marginLeft: 'auto',
    marginRight: 'auto',
    maxWidth: 'var(--container-3xl)',
  },
  articleLead: {
    marginTop: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(11 / 12 * 100%)',
  },
  paragraphHeading: {
    marginTop: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(4 / 5 * 100%)',
  },
  paragraphLine: {
    marginTop: 'calc(var(--spacing) * 8)',
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 48)',
  },
  paragraphEnd: {
    marginTop: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 4)',
    width: '100%',
  },
  listHeading: {
    marginTop: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(10 / 12 * 100%)',
  },
  listLine: {
    marginTop: 'calc(var(--spacing) * 3)',
    height: 'calc(var(--spacing) * 4)',
    width: 'calc(3 / 4 * 100%)',
  },
  loadingRegion: {
    animation: {
      default: 'var(--animate-pulse)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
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
  framedContent: {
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
  navigation: {
    marginBottom: 'calc(var(--spacing) * 6)',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 'calc(var(--spacing) * 1)',
    borderBottomStyle: 'solid',
    borderBottomWidth: '1px',
    borderColor: colors.border,
  },
  navigationItem: {
    paddingLeft: {
      default: 'calc(var(--spacing) * 3)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 4)',
    },
    paddingRight: {
      default: 'calc(var(--spacing) * 3)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 4)',
    },
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
  },
  navigationLabel: {
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 14)',
  },
});
