import * as stylex from '@stylexjs/stylex';
import { Textarea } from './ui/Textarea.tsx';

export function AutoTextarea({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}): React.JSX.Element {
  return (
    <Textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      xstyle={styles.autosize}
    />
  );
}

const styles = stylex.create({
  autosize: {
    resize: 'none',
    overflow: {
      default: 'auto',
      '@supports (field-sizing: content)': 'hidden',
    },
    minHeight: '2.5rem',
    fieldSizing: 'content',
  },
});
