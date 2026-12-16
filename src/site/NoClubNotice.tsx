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
    <aside
      aria-label="Club announcement"
      className="relative isolate overflow-hidden bg-emerald-950 text-amber-50"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-20"
        style={{
          backgroundImage: 'radial-gradient(circle, #fef3c7 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1.5"
        style={{
          backgroundImage: 'repeating-linear-gradient(135deg, #b91c1c 0 10px, #fff7ed 10px 20px)',
        }}
      />
      {['left-6 lg:left-20', 'right-16 lg:right-24 -scale-x-100'].map((position) => (
        <svg
          key={position}
          aria-hidden="true"
          viewBox="0 0 100 80"
          fill="none"
          className={`pointer-events-none absolute top-1/2 hidden h-20 w-24 -translate-y-1/2 sm:block ${position}`}
        >
          <path
            d="M55 54C33 55 13 36 9 13L24 18L31 8L39 25L51 24C47 36 52 45 55 54Z"
            fill="#15803d"
          />
          <path
            d="M53 54C52 34 65 13 88 8L84 24L96 31L80 39L81 51C68 46 60 51 53 54Z"
            fill="#22c55e"
          />
          <path d="M21 24L54 56L82 22" stroke="#86efac" strokeWidth="1.5" />
          <circle cx="47" cy="55" r="9" fill="#dc2626" />
          <circle cx="63" cy="54" r="9" fill="#ef4444" />
          <circle cx="56" cy="67" r="9" fill="#b91c1c" />
          <circle cx="45" cy="52" r="2" fill="#fecaca" />
          <circle cx="61" cy="51" r="2" fill="#fecaca" />
        </svg>
      ))}
      <div className="relative px-14 py-6 text-center sm:px-36 lg:px-52">
        <p className="flex items-center justify-center gap-2 font-serif text-3xl font-bold tracking-tight text-amber-100 sm:text-4xl">
          <span aria-hidden="true" className="shrink-0 text-lg text-amber-300">
            ✦
          </span>
          Merry Christmas!
          <span aria-hidden="true" className="shrink-0 text-lg text-amber-300">
            ✦
          </span>
        </p>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-emerald-50 sm:text-base">
          Our next club meeting is{' '}
          <span className="whitespace-nowrap">Tuesday, January 12, 2027.</span>
        </p>
      </div>
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={close}
        className="absolute top-3 right-2 flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-2xl leading-none text-amber-100 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
      >
        <span aria-hidden="true">×</span>
      </button>
    </aside>
  );
}
