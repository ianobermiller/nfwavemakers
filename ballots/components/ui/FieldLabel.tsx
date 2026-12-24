import { cn } from '@/lib/cn.ts';
import type { ReactNode } from 'react';
import { Muted } from './Muted.tsx';

export function FieldLabel({
  label,
  optional = false,
  hint,
  className,
  children,
}: {
  label: string;
  optional?: boolean;
  hint?: string;
  className?: string;
  children: ReactNode;
}): React.JSX.Element {
  return (
    <label className={cn('flex flex-col gap-1 font-normal', className)}>
      <span className="font-semibold">{label}</span>
      {(optional || hint) && (
        <Muted as="span" size="xs" className="font-normal">
          {optional ? (hint ? `Optional · ${hint}` : 'Optional') : hint}
        </Muted>
      )}
      {children}
    </label>
  );
}
