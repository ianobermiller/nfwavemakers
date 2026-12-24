import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { KebabIcon } from './KebabIcon.tsx';

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'> & {
  'aria-label': string;
};
export const MoreActionsButton = forwardRef<HTMLButtonElement, Props>(
  function MoreActionsButton(props, ref): React.JSX.Element {
    return (
      <button
        ref={ref}
        type="button"
        aria-haspopup="menu"
        {...stylex.props(styles.trigger)}
        {...props}
      >
        <KebabIcon />
      </button>
    );
  },
);

const styles = stylex.create({
  trigger: {
    display: 'inline-flex',
    minHeight: 'calc(var(--spacing) * 11)',
    minWidth: 'calc(var(--spacing) * 11)',
    flexShrink: 0,
    cursor: {
      default: 'pointer',
      ':disabled': 'not-allowed',
    },
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 'var(--radius-lg)',
    padding: 'calc(var(--spacing) * 1.5)',
    color: {
      default: colors.textMuted,
      '@media (hover: hover)': {
        default: null,
        ':enabled:hover': colors.text,
      },
    },
    backgroundColor: {
      default: null,
      '@media (hover: hover)': {
        default: null,
        ':enabled:hover': colors.surfaceHover,
      },
    },
    opacity: {
      default: null,
      ':disabled': '50%',
    },
  },
});
