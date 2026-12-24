import * as stylex from '@stylexjs/stylex';

export function KebabIcon(): React.JSX.Element {
  return (
    <svg aria-hidden="true" {...stylex.props(styles.icon)} fill="currentColor" viewBox="0 0 16 16">
      <circle cx="8" cy="3" r="1.5" />
      <circle cx="8" cy="8" r="1.5" />
      <circle cx="8" cy="13" r="1.5" />
    </svg>
  );
}

const styles = stylex.create({
  icon: {
    width: 'calc(var(--spacing) * 4)',
    height: 'calc(var(--spacing) * 4)',
  },
});
