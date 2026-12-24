import * as stylex from '@stylexjs/stylex';
import { colors } from '../../../src/colors.stylex.ts';
import { useRef, type ComponentProps } from 'react';
import { Input } from './Input.tsx';

type Props = Omit<ComponentProps<typeof Input>, 'type' | 'value' | 'onChange'> & {
  value: string;
  onValueChange: (value: string) => void;
};
export function SearchInput({ value, onValueChange, xstyle, ...rest }: Props): React.JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  return (
    <div ref={containerRef} {...stylex.props(styles.container)}>
      <Input
        {...rest}
        type="search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        xstyle={[styles.input, xstyle ?? null]}
      />
      {value.length > 0 && (
        <button
          type="button"
          aria-label="Clear search"
          {...stylex.props(styles.clearButton)}
          onClick={() => {
            onValueChange('');
            containerRef.current?.querySelector('input')?.focus();
          }}
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="m4 4 8 8M12 4l-8 8"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

const styles = stylex.create({
  container: {
    position: 'relative',
  },
  input: {
    minHeight: 'calc(var(--spacing) * 11)',
    paddingRight: 'calc(var(--spacing) * 12)',
    '::-webkit-search-cancel-button': {
      appearance: 'none',
    },
  },
  clearButton: {
    position: 'absolute',
    top: 'calc(1 / 2 * 100%)',
    right: 'calc(var(--spacing) * 0)',
    display: 'flex',
    height: 'calc(var(--spacing) * 11)',
    width: 'calc(var(--spacing) * 11)',
    translate: '0 -50%',
    transform: {
      default: null,
      '@supports not (translate: 0)': 'translate(0, -50%)',
    },
    cursor: 'pointer',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 'var(--radius-lg)',
    color: {
      default: colors.textMuted,
      '@media (hover: hover)': {
        default: null,
        ':hover': colors.textStrong,
      },
    },
    outlineStyle: {
      default: null,
      ':focus-visible': 'solid',
    },
    outlineWidth: {
      default: null,
      ':focus-visible': '2px',
    },
    outlineColor: {
      default: null,
      ':focus-visible': 'var(--color-nf-accent)',
    },
  },
});
