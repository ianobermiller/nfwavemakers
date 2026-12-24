import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
import type { ReactNode } from 'react';

export function CenteredPanel({ children }: { children: ReactNode }): React.JSX.Element {
  return (
    <div {...stylex.props(styles.panel)}>
      <div {...stylex.props(styles.header)}>{children}</div>
    </div>
  );
}

const styles = stylex.create({
  panel: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingLeft: 'calc(var(--spacing) * 4)',
    paddingRight: 'calc(var(--spacing) * 4)',
    paddingTop: {
      default: 'calc(var(--spacing) * 8)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 16)',
    },
    paddingBottom: {
      default: 'calc(var(--spacing) * 8)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 16)',
    },
  },
  header: {
    display: 'flex',
    width: '100%',
    maxWidth: 'var(--container-sm)',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 4)',
    borderRadius: 'var(--radius-2xl)',
    backgroundColor: colors.surface,
    padding: {
      default: 'calc(var(--spacing) * 5)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 8)',
    },
    '--style-shadow':
      '0 20px 25px -5px var(--style-shadow-color, rgb(0 0 0 / 0.1)), 0 8px 10px -6px var(--style-shadow-color, rgb(0 0 0 / 0.1))',
    boxShadow:
      'var(--style-inset-shadow), var(--style-inset-ring-shadow), var(--style-ring-offset-shadow), var(--style-ring-shadow), var(--style-shadow)',
  },
});
