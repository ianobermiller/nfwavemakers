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
  className,
  tone = 'slate',
}: {
  className: string;
  tone?: 'slate' | 'on-blue';
}): React.JSX.Element {
  const color = tone === 'on-blue' ? 'bg-white/25' : 'bg-slate-200 dark:bg-slate-700';
  return <div className={`rounded-md ${color} ${className}`} />;
}

function Card({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
      {children}
    </div>
  );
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
        <div className="mb-3 flex items-center justify-between">
          <Block className="h-5 w-32" />
          <Block className="h-11 w-36" />
        </div>
        <TableSkeleton layout="speech" />
      </div>
    );
  return (
    <div className="flex flex-col gap-6">
      <section>
        <Block className="mb-3 h-5 w-40" />
        <TableSkeleton layout="debates" />
      </section>
      <section>
        <Block className="mb-3 h-5 w-32" />
        <TableSkeleton layout={student ? 'feedback' : 'debates'} />
      </section>
    </div>
  );
}

function DetailSkeleton(): React.JSX.Element {
  return (
    <div>
      <Block className="mb-4 h-4 w-24" />
      <Block className="mb-4 h-5 w-64" />
      <Card>
        <Block className="h-3 w-40" />
        <Block className="mt-2 h-3 w-28" />
        <Block className="mt-2 h-3 w-full" />
      </Card>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <Block className="h-4 w-32" />
          <Block className="mt-3 h-3 w-full" />
          <Block className="mt-2 h-3 w-5/6" />
          <Block className="mt-2 h-3 w-2/3" />
        </Card>
        <Card>
          <Block className="h-4 w-36" />
          <Block className="mt-3 h-3 w-full" />
          <Block className="mt-2 h-3 w-4/5" />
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
      <div className="mb-4 flex items-center justify-between gap-3">
        <Block className="h-6 w-40" />
        {!ballots && <Block className={users ? 'h-9 w-36' : 'h-9 w-20'} />}
      </div>
      {(ballots || users) && (
        <div className="mb-5 flex flex-wrap gap-4">
          <Block className={users ? 'h-12 w-96 max-w-full' : 'h-12 w-44'} />
          <Block className="h-12 w-64 max-w-full" />
        </div>
      )}
      <TableSkeleton layout={ballots ? 'speech' : users ? 'users' : 'manage'} />
    </div>
  );
}

function FormSkeleton({ profile = false }: { profile?: boolean }): React.JSX.Element {
  return (
    <div className={profile ? 'mx-auto max-w-sm space-y-4' : 'space-y-4'}>
      {profile && <Block className="mx-auto h-16 w-16 rounded-full" />}
      <Block className="h-5 w-36" />
      <div
        className={
          profile
            ? 'space-y-4'
            : 'rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-800'
        }
      >
        <div className={profile ? 'space-y-4' : 'grid gap-4 sm:grid-cols-2'}>
          {Array.from({ length: profile ? 4 : 6 }, (_, index) => (
            <div key={index}>
              <Block className="mb-2 h-3 w-20" />
              <Block className="h-11 w-full" />
            </div>
          ))}
        </div>
        <Block className="mt-5 h-12 w-full" />
      </div>
    </div>
  );
}

function EditorSkeleton(): React.JSX.Element {
  return (
    <div className="max-w-3xl space-y-4">
      <Block className="h-6 w-40" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index}>
            <Block className="mb-2 h-3 w-16" />
            <Block className="h-11 w-full" />
          </div>
        ))}
      </div>
      <Block className="h-3 w-20" />
      <Block className="h-11 w-full" />
      <Block className="h-3 w-24" />
      <Block className="h-80 w-full" />
      <Block className="h-12 w-full" />
    </div>
  );
}

function AuthSkeleton(): React.JSX.Element {
  return (
    <div className="flex items-start justify-center px-4 py-8 sm:px-6 sm:py-16">
      <div className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-5 shadow-lg sm:p-8 dark:bg-slate-800">
        <Block className="mx-auto h-6 w-56 max-w-full" />
        <Block className="h-4 w-full" />
        <Block className="h-4 w-4/5" />
        <Block className="mt-6 h-3 w-16" />
        <Block className="h-11 w-full" />
        <Block className="h-12 w-full" />
        <Block className="mx-auto h-4 w-32" />
      </div>
    </div>
  );
}

function LessonsSkeleton(): React.JSX.Element {
  return (
    <>
      <div className="bg-gradient-to-br from-nf-blue to-nf-blue-mid px-5 py-14 text-center">
        <Block className="mx-auto h-10 w-48" tone="on-blue" />
        <Block className="mx-auto mt-3 h-4 w-72" tone="on-blue" />
      </div>
      <section className="px-5 py-16">
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          <Card>
            <Block className="h-3 w-40" />
            <Block className="mt-2 h-5 w-64" />
          </Card>
          <Card>
            <Block className="h-3 w-36" />
            <Block className="mt-2 h-5 w-56" />
          </Card>
          <Card>
            <Block className="h-3 w-44" />
            <Block className="mt-2 h-5 w-60" />
          </Card>
        </div>
      </section>
    </>
  );
}

function LessonSkeleton(): React.JSX.Element {
  return (
    <>
      <div className="bg-gradient-to-br from-nf-blue to-nf-blue-mid px-5 py-14 text-center">
        <Block className="mx-auto h-3 w-40" tone="on-blue" />
        <Block className="mx-auto mt-3 h-10 w-80 max-w-full" tone="on-blue" />
        <Block className="mx-auto mt-3 h-4 w-56" tone="on-blue" />
      </div>
      <section className="px-5 py-16">
        <div className="mx-auto max-w-3xl">
          <Block className="h-4 w-full" />
          <Block className="mt-3 h-4 w-11/12" />
          <Block className="mt-3 h-4 w-4/5" />
          <Block className="mt-8 h-5 w-48" />
          <Block className="mt-3 h-4 w-full" />
          <Block className="mt-3 h-4 w-10/12" />
          <Block className="mt-3 h-4 w-3/4" />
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
        className="animate-pulse motion-reduce:animate-none"
      >
        <p className="sr-only">Loading page</p>
        <div aria-hidden="true">
          {auth ? (
            <AuthSkeleton />
          ) : framed ? (
            <div className="mx-auto w-full max-w-4xl flex-1 px-3 py-5 pb-12 sm:px-4 sm:py-6">
              {kind !== 'editor' && (
                <div className="mb-6 flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-700">
                  {Array.from({ length: user?.role === 'admin' ? 5 : 2 }, (_, index) => (
                    <div key={index} className="px-3 py-3 sm:px-4">
                      <Block className="h-5 w-14" />
                    </div>
                  ))}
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
