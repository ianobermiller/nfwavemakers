import * as stylex from '@stylexjs/stylex';
import { colors } from '../../colors.stylex.ts';
import type { ReactNode } from 'react';

export function FaqItem({
  question,
  children,
}: {
  question: string;
  children: ReactNode;
}): React.JSX.Element {
  return (
    <details {...stylex.props(styles.disclosure)} data-about="faq">
      <summary>{question}</summary>
      {children}
    </details>
  );
}

const styles = stylex.create({
  disclosure: {
    overflow: 'hidden',
    borderRadius: 'var(--radius-lg)',
    backgroundColor: colors.surface,
    '--style-shadow':
      '0 1px 3px 0 var(--style-shadow-color, rgb(0 0 0 / 0.1)), 0 1px 2px -1px var(--style-shadow-color, rgb(0 0 0 / 0.1))',
    boxShadow:
      'var(--style-inset-shadow), var(--style-inset-ring-shadow), var(--style-ring-offset-shadow), var(--style-ring-shadow), var(--style-shadow)',
  },
});
