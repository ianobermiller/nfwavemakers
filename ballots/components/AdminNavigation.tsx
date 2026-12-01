import type { MouseEvent } from 'react';
import { cn } from 'cnfast';
import { useAppUser } from '../hooks/auth.tsx';
import { navigate } from '@/hooks/useHashRoute.ts';

export type AdminSection = 'dashboard' | 'admin' | 'admin-ballots' | 'admin-users';

const ITEMS: { path: AdminSection; label: string }[] = [
  { path: 'dashboard', label: 'My Judging' },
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
  if (user?.role !== 'admin') return null;
  return (
    <div className="mb-6">
      <nav
        aria-label="Administration"
        className="flex gap-1 border-b border-slate-200 dark:border-slate-700"
      >
        {ITEMS.map(({ path, label }) => (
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
