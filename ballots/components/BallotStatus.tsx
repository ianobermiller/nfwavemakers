export function BallotStatus({ submitted }: { submitted: boolean }): React.JSX.Element {
  return (
    <span
      className={
        submitted
          ? 'inline-flex whitespace-nowrap items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200'
          : 'inline-flex whitespace-nowrap items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300'
      }
    >
      {submitted && <span aria-hidden="true">✓</span>}
      {submitted ? 'Submitted' : 'Draft'}
    </span>
  );
}
