import { useRef, type KeyboardEvent } from 'react';
import { Button } from './Button.tsx';

export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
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
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className="inline-grid h-12 max-w-full auto-cols-[minmax(5rem,1fr)] grid-flow-col gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1 dark:bg-slate-900 sm:shrink-0"
    >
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
          className="whitespace-nowrap"
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}
