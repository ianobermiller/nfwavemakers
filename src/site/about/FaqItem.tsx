import type { ReactNode } from 'react';

export function FaqItem({
  question,
  children,
}: {
  question: string;
  children: ReactNode;
}): React.JSX.Element {
  return (
    <details className="group/faq overflow-hidden rounded-lg bg-white shadow-sm dark:bg-slate-800">
      <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-semibold text-nf-blue after:ml-4 after:text-xl after:font-light after:text-nf-accent after:content-['+'] group-open/faq:after:rotate-45 dark:text-white [&::-webkit-details-marker]:hidden">
        {question}
      </summary>
      {children}
    </details>
  );
}

export function FaqParagraph({ children }: { children: ReactNode }): React.JSX.Element {
  return (
    <p className="border-t border-slate-100 px-5 py-3 text-sm leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">
      {children}
    </p>
  );
}
