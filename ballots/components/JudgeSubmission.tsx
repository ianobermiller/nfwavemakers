export function JudgeSubmission({
  name,
  submitted,
}: {
  name: string;
  submitted: boolean | null;
}): React.JSX.Element {
  const status =
    submitted === null
      ? 'Submission status unavailable'
      : submitted
        ? 'Submitted'
        : 'Not submitted';
  return (
    <span className="inline-flex items-center gap-1.5" title={`${name}: ${status}`}>
      <span>{name}</span>
      <svg
        role="img"
        aria-label={`${name}: ${status}`}
        className={
          submitted
            ? 'size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400'
            : 'size-3.5 shrink-0 text-slate-400 dark:text-slate-500'
        }
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <circle cx="8" cy="8" r="6" />
        {submitted === null ? (
          <text x="8" y="11.5" textAnchor="middle" fontSize="10" fill="currentColor" stroke="none">
            ?
          </text>
        ) : submitted ? (
          <path d="m5 8 2 2 4-4" />
        ) : (
          <path d="M8 4.5V8l2 1.5" />
        )}
      </svg>
    </span>
  );
}
