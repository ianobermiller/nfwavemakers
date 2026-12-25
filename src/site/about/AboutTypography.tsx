import type { ReactNode } from 'react';

export function AboutHeading({ children }: { children: ReactNode }): React.JSX.Element {
  return <h2 className="mb-4 text-3xl font-bold text-nf-blue dark:text-white">{children}</h2>;
}
export function AboutParagraph({ children }: { children: ReactNode }): React.JSX.Element {
  return (
    <p className="mb-4 max-w-3xl leading-relaxed text-slate-600 dark:text-slate-300">{children}</p>
  );
}
