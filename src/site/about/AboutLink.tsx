import type { AnchorHTMLAttributes } from 'react';
import { navigate } from '../../hooks/useHashRoute.ts';

export function AboutLink({
  href,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement>): React.JSX.Element {
  return (
    <a
      href={href}
      className="text-nf-blue-mid group-hover/about:underline"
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
