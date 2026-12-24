import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';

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
    <span {...stylex.props(styles.status)} title={`${name}: ${status}`}>
      <svg
        role="img"
        aria-label={`${name}: ${status}`}
        {...stylex.props(submitted ? styles.submitted : styles.pending)}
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
      <span>{name}</span>
    </span>
  );
}

const styles = stylex.create({
  status: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'calc(var(--spacing) * 1.5)',
  },
  submitted: {
    width: 'calc(var(--spacing) * 3.5)',
    height: 'calc(var(--spacing) * 3.5)',
    flexShrink: 0,
    color: colors.successAccent,
  },
  pending: {
    width: 'calc(var(--spacing) * 3.5)',
    height: 'calc(var(--spacing) * 3.5)',
    flexShrink: 0,
    color: colors.textPlaceholder,
  },
});
