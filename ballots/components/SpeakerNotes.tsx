import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import { Muted } from './ui/Muted.tsx';

interface Props {
  notes: string;
}

export function SpeakerNotes({ notes }: Props): React.JSX.Element {
  return (
    <div {...stylex.props(styles.notes)}>
      <Muted size="xs" xstyle={styles.label}>
        Notes
      </Muted>
      <p {...stylex.props(styles.text)}>{notes}</p>
    </div>
  );
}

const styles = stylex.create({
  notes: {
    borderRadius: 'var(--radius-lg)',
    backgroundColor: colors.surface,
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
  },
  label: {
    marginBottom: 'calc(var(--spacing) * 1)',
    fontWeight: 'var(--font-weight-semibold)',
  },
  text: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    whiteSpace: 'pre-wrap',
    color: colors.textDetail,
  },
});
