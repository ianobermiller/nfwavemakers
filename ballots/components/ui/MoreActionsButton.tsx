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
        className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg p-1.5 text-slate-500 dark:text-slate-400 enabled:hover:bg-slate-100 enabled:dark:hover:bg-slate-700 enabled:hover:text-slate-800 enabled:dark:hover:text-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
        {...props}
      >
        <KebabIcon />
      </button>
    );
  },
);
