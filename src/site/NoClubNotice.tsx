import { useState } from 'react';
import {
  noClubNoticeWhen,
  readNoClubNoticeDismissed,
  writeNoClubNoticeDismissed,
} from './noClubNotice.ts';

export function NoClubNotice(): React.JSX.Element | null {
  const when = noClubNoticeWhen();
  const [dismissed, setDismissed] = useState(() => readNoClubNoticeDismissed(localStorage));

  if (when === null || dismissed) return null;

  function close(): void {
    try {
      writeNoClubNoticeDismissed(localStorage);
    } catch {
      // Private browsing can reject storage writes. Still hide the note.
    }
    setDismissed(true);
  }

  return (
    <aside aria-label="Club announcement" className="relative bg-amber-300 text-nf-blue">
      <div className="px-14 py-4 text-center">
        <p className="text-xl font-extrabold tracking-tight">
          {when === 'today' ? 'Club meets today' : 'Next club: January 12'}
        </p>
        <p className="mx-auto mt-1 max-w-2xl text-base leading-relaxed">
          Our next club meeting is Tuesday, January 12, 2027.
        </p>
      </div>
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={close}
        className="absolute top-2 right-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-2xl leading-none text-nf-blue hover:bg-amber-400/80"
      >
        <span aria-hidden="true">×</span>
      </button>
    </aside>
  );
}
