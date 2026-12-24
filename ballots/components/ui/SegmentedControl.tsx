import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
import { useRef, type KeyboardEvent } from 'react';
import { Button } from './Button.tsx';

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly {
    value: T;
    label: string;
  }[];
  value: T;
  onChange: (value: T) => void;
}): React.JSX.Element {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const delta =
      event.key === 'ArrowRight' || event.key === 'ArrowDown'
        ? 1
        : event.key === 'ArrowLeft' || event.key === 'ArrowUp'
          ? -1
          : event.key === 'Home'
            ? 'home'
            : event.key === 'End'
              ? 'end'
              : null;
    if (delta === null) return;
    event.preventDefault();
    const index = options.findIndex((option) => option.value === value);
    const nextIndex =
      delta === 'home'
        ? 0
        : delta === 'end'
          ? options.length - 1
          : (index + delta + options.length) % options.length;
    const next = options[nextIndex];
    if (!next) return;
    onChange(next.value);
    buttons.current[nextIndex]?.focus();
  }
  return (
    <div role="radiogroup" aria-label={label} onKeyDown={onKeyDown} {...stylex.props(styles.group)}>
      {options.map((option, index) => (
        <Button
          key={option.value}
          ref={(node) => {
            buttons.current[index] = node;
          }}
          role="radio"
          aria-checked={value === option.value}
          tabIndex={value === option.value ? 0 : -1}
          variant={value === option.value ? 'primary' : 'ghost'}
          size="md"
          xstyle={styles.option}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

const styles = stylex.create({
  group: {
    display: 'inline-grid',
    height: 'calc(var(--spacing) * 12)',
    maxWidth: '100%',
    gridAutoColumns: 'minmax(5rem,1fr)',
    gridAutoFlow: 'column',
    gap: 'calc(var(--spacing) * 1)',
    overflowX: 'auto',
    borderRadius: 'var(--radius-lg)',
    backgroundColor: colors.surfaceInset,
    padding: 'calc(var(--spacing) * 1)',
    flexShrink: {
      default: null,
      '@media (width >= 40rem)': 0,
    },
  },
  option: {
    whiteSpace: 'nowrap',
  },
});
