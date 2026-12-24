import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
import type { SelectHTMLAttributes } from 'react';

interface Props extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> {
  xstyle?: stylex.StyleXStyles;
}

export function Select({ xstyle, style, ...rest }: Props): React.JSX.Element {
  const compiled = stylex.props(styles.select, xstyle);
  return <select {...rest} {...compiled} style={{ ...compiled.style, ...style }} />;
}

const styles = stylex.create({
  select: {
    width: '100%',
    cursor: 'pointer',
    scrollMarginTop: 'calc(var(--spacing) * 24)',
    appearance: 'none',
    borderRadius: 'var(--radius-lg)',
    borderStyle: 'solid',
    borderWidth: '2px',
    borderColor: {
      default: colors.border,
      ':focus': 'var(--color-nf-accent)',
    },
    backgroundColor: colors.surface,
    paddingTop: 'calc(var(--spacing) * 2.5)',
    paddingBottom: 'calc(var(--spacing) * 2.5)',
    paddingRight: 'calc(var(--spacing) * 10)',
    paddingLeft: 'calc(var(--spacing) * 3)',
    fontFamily: 'inherit',
    fontSize: 'var(--text-base)',
    lineHeight: 'var(--style-leading, var(--text-base--line-height))',
    fontWeight: 'var(--font-weight-normal)',
    color: colors.textStrong,
    transitionProperty:
      'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --style-gradient-from, --style-gradient-via, --style-gradient-to',
    transitionTimingFunction: 'var(--style-ease, var(--default-transition-timing-function))',
    transitionDuration: 'var(--style-duration, var(--default-transition-duration))',
    outlineStyle: 'none',
    backgroundImage: {
      default:
        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2364748b' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")",
      '@media (prefers-color-scheme: dark)':
        "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%2394a3b8' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E\")",
    },
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 0.75rem center',
    backgroundSize: '1rem',
  },
});
