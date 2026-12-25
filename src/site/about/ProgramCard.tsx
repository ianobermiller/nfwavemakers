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
    <div className="flex flex-col overflow-hidden rounded-xl bg-white shadow-md dark:bg-slate-800">
      <img src={image} alt={imageDescription} className="h-48 w-full object-cover" />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="mb-2 text-lg font-bold text-nf-blue dark:text-white">{title}</h3>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{children}</p>
      </div>
    </div>
  );
}
