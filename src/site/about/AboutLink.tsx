import * as stylex from '@stylexjs/stylex';
import type { AnchorHTMLAttributes } from 'react';
import { navigate } from '../../hooks/useHashRoute.ts';

export function AboutLink({
  href,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement>): React.JSX.Element {
  return (
    <a
      href={href}
      {...stylex.props(styles.link)}
      {...rest}
      onClick={(event) => {
        if (href === '/schedule' || href === '/lessons' || href?.startsWith('/lessons/')) {
          event.preventDefault();
          navigate(href.replace(/^\//, ''));
        }
      }}
    />
  );
}

const styles = stylex.create({
  link: {
    color: 'var(--color-nf-blue-mid)',
    textDecorationLine: {
      default: null,
      '@media (hover: hover)': { default: null, [stylex.when.ancestor(':hover')]: 'underline' },
    },
  },
});
