import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { colors } from '../../colors.stylex.ts';
export function AboutHeading({ children }: { children: ReactNode }): React.JSX.Element {
  return <h2 {...stylex.props(styles.heading)}>{children}</h2>;
}
export function AboutParagraph({ children }: { children: ReactNode }): React.JSX.Element {
  return <p {...stylex.props(styles.paragraph)}>{children}</p>;
}
const styles = stylex.create({
  heading: {
    marginBottom: 'calc(var(--spacing) * 4)',
    fontSize: 'var(--text-3xl)',
    lineHeight: 'var(--text-3xl--line-height)',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.heading,
  },
  paragraph: {
    marginBottom: 'calc(var(--spacing) * 4)',
    maxWidth: 'var(--container-3xl)',
    lineHeight: 'var(--leading-relaxed)',
    color: colors.textSecondary,
  },
});
