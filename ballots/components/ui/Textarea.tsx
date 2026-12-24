import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
import type { TextareaHTMLAttributes } from 'react';

interface Props extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> {
  xstyle?: stylex.StyleXStyles;
}

export function Textarea({ xstyle, style, ...rest }: Props): React.JSX.Element {
  const compiled = stylex.props(styles.textarea, xstyle);
  return (
    <textarea
      {...compiled}
      style={{
        ...compiled.style,
        fieldSizing: 'content',
        ...style,
      }}
      {...rest}
    />
  );
}

const styles = stylex.create({
  textarea: {
    width: '100%',
    resize: 'none',
    scrollMarginTop: 'calc(var(--spacing) * 24)',
    borderRadius: 'var(--radius-lg)',
    borderStyle: 'solid',
    borderWidth: '2px',
    borderColor: {
      default: colors.border,
      ':focus': 'var(--color-nf-accent)',
    },
    backgroundColor: colors.surface,
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2.5)',
    paddingBottom: 'calc(var(--spacing) * 2.5)',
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
  },
});
