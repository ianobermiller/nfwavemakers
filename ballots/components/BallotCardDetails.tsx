import type { ReactNode } from 'react';
import type { User } from '../data/model.ts';
import { Avatar } from './Avatar.tsx';

export function SpeakerAvatars({
  members,
}: {
  members: Pick<User, 'id' | 'name' | 'avatarUrl'>[];
}): React.JSX.Element | null {
  if (members.length === 0) return null;
  return (
    <span className="flex -space-x-1 shrink-0" aria-hidden="true">
      {members.map((member) => (
        <Avatar
          key={member.id}
          name={member.name ?? member.id}
          imageURL={member.avatarUrl ?? undefined}
          size="xs"
          className="ring-2 ring-white dark:ring-slate-800"
        />
      ))}
    </span>
  );
}

export function BallotStatus({ submitted }: { submitted: boolean }): React.JSX.Element {
  return (
    <span
      className={
        submitted
          ? 'inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
          : 'inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300'
      }
    >
      {submitted && <span aria-hidden="true">✓</span>}
      {submitted ? 'Submitted' : 'Draft'}
    </span>
  );
}

export function BallotCardDetails({
  date,
  event,
  room,
  badge,
  result,
  participants,
  title,
  judgeNames,
}: {
  date: string;
  event: string;
  room?: string | undefined;
  badge?: ReactNode;
  result?: ReactNode;
  participants: ReactNode;
  title?: string | undefined;
  judgeNames: string[];
}): React.JSX.Element {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{date}</span>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          {event}
          {room && ` · ${room}`}
        </span>
        {badge != null && (
          <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">{badge}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 text-base font-semibold text-slate-800 dark:text-slate-100">
        {participants}
      </div>
      {title && (
        <span className="-mt-1 break-words text-xs text-slate-600 dark:text-slate-300">
          {title}
        </span>
      )}
      {(judgeNames.length > 0 || result != null) && (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-slate-200 pt-3 text-xs font-normal text-slate-500 dark:border-slate-700 dark:text-slate-400">
          {judgeNames.length > 0 && (
            <span>
              <span>Judge{judgeNames.length === 1 ? '' : 's'}:</span>{' '}
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {judgeNames.join(', ')}
              </span>
            </span>
          )}
          {result != null && <span>{result}</span>}
        </div>
      )}
    </div>
  );
}
