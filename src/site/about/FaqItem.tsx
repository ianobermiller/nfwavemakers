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
    <details {...stylex.props(styles.disclosure, stylex.defaultMarker())}>
      <summary {...stylex.props(styles.summary)}>{question}</summary>
      {children}
    </details>
  );
}

export function FaqParagraph({ children }: { children: ReactNode }): React.JSX.Element {
  return <p {...stylex.props(styles.answer)}>{children}</p>;
}

const styles = stylex.create({
  answer: {
    borderTopStyle: 'solid',
    borderTopWidth: 1,
    borderColor: {
      default: 'var(--color-slate-100)',
      '@media (prefers-color-scheme: dark)': 'var(--color-white-a10)',
    },
    paddingInline: 'calc(var(--spacing) * 5)',
    paddingBlock: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--leading-relaxed)',
    color: colors.textSecondary,
  },
  summary: {
    display: 'flex',
    cursor: 'pointer',
    listStyleType: 'none',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingInline: 'calc(var(--spacing) * 5)',
    paddingBlock: 'calc(var(--spacing) * 4)',
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.heading,
    '::-webkit-details-marker': { display: 'none' },
    '::after': {
      marginLeft: 'calc(var(--spacing) * 4)',
      fontSize: 'var(--text-xl)',
      lineHeight: 'var(--text-xl--line-height)',
      fontWeight: 'var(--font-weight-light)',
      color: 'var(--color-nf-accent)',
      content: '"+"',
      transform: { default: null, [stylex.when.ancestor('[open]')]: 'rotate(45deg)' },
    },
  },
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
