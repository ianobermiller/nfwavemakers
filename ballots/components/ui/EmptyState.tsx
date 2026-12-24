import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
import type { ReactNode } from 'react';

export function EmptyState({ children }: { children: ReactNode }): React.JSX.Element {
  return <p {...stylex.props(styles.message)}>{children}</p>;
}

const styles = stylex.create({
  message: {
    paddingTop: 'calc(var(--spacing) * 12)',
    paddingBottom: 'calc(var(--spacing) * 12)',
    textAlign: 'center',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textPlaceholder,
  },
});
