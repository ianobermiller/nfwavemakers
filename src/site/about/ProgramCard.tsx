import * as stylex from '@stylexjs/stylex';
import { colors } from '../../colors.stylex.ts';
import type { ReactNode } from 'react';

export function ProgramCard({
  image,
  imageDescription,
  title,
  children,
}: {
  image: string;
  imageDescription: string;
  title: string;
  children: ReactNode;
}): React.JSX.Element {
  return (
    <div {...stylex.props(styles.card)}>
      <img src={image} alt={imageDescription} {...stylex.props(styles.photo)} />
      <div {...stylex.props(styles.description)}>
        <h3 {...stylex.props(styles.title)}>{title}</h3>
        <p {...stylex.props(styles.summary)}>{children}</p>
      </div>
    </div>
  );
}

const styles = stylex.create({
  title: {
    marginBottom: 'calc(var(--spacing) * 2)',
    fontSize: 'var(--text-lg)',
    lineHeight: 'var(--text-lg--line-height)',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.heading,
  },
  summary: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--leading-relaxed)',
    color: colors.textSecondary,
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    borderRadius: 'var(--radius-xl)',
    backgroundColor: colors.surface,
    '--style-shadow':
      '0 4px 6px -1px var(--style-shadow-color, rgb(0 0 0 / 0.1)), 0 2px 4px -2px var(--style-shadow-color, rgb(0 0 0 / 0.1))',
    boxShadow:
      'var(--style-inset-shadow), var(--style-inset-ring-shadow), var(--style-ring-offset-shadow), var(--style-ring-shadow), var(--style-shadow)',
  },
  photo: {
    height: 'calc(var(--spacing) * 48)',
    width: '100%',
    objectFit: 'cover',
  },
  description: {
    display: 'flex',
    flex: '1',
    flexDirection: 'column',
    padding: 'calc(var(--spacing) * 5)',
  },
});
