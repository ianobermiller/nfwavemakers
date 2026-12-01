import type { MouseEvent } from 'react';
import { cn } from 'cnfast';
import { useAppUser } from '../hooks/auth.tsx';
import { navigate } from '@/hooks/useHashRoute.ts';

export type AdminSection = 'dashboard' | 'speech/new' | 'admin' | 'admin-ballots' | 'admin-users';

const ITEMS: { path: AdminSection; label: string }[] = [
  { path: 'dashboard', label: 'Judge Debate' },
  { path: 'speech/new', label: 'Judge Speech' },
  { path: 'admin', label: 'Debates' },
  { path: 'admin-ballots', label: 'Ballots' },
  { path: 'admin-users', label: 'Users' },
];

function follow(event: MouseEvent<HTMLAnchorElement>, path: string): void {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
    return;
  event.preventDefault();
  navigate(path);
}

export function AdminNavigation({
  current,
}: {
  current: AdminSection | undefined;
}): React.JSX.Element | null {
  const user = useAppUser();
  if (!user?.role) return null;
  const items = ITEMS.filter(
    ({ path }) => user.role === 'admin' || path === 'dashboard' || path === 'speech/new',
  );
  return (
    <div className="mb-6">
      <nav
        aria-label="Ballots"
        className="flex flex-wrap gap-1 border-b border-slate-200 dark:border-slate-700"
      >
        {items.map(({ path, label }) => (
          <a
            key={path}
            href={`/${path}`}
            aria-current={current === path ? 'page' : undefined}
            onClick={(event) => follow(event, path)}
            className={cn(
              '-mb-px whitespace-nowrap border-b-2 px-3 py-3 text-sm font-semibold no-underline hover:no-underline sm:px-4',
              current === path
                ? 'border-nf-blue text-nf-blue dark:border-nf-blue-d dark:text-nf-blue-d'
                : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800 dark:text-slate-400 dark:hover:border-slate-500 dark:hover:text-slate-100',
            )}
          >
            {label}
          </a>
        ))}
      </nav>
    </div>
  );
}
