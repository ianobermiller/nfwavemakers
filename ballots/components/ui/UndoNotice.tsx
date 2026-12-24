import * as stylex from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import { Button } from './Button.tsx';
import { Card } from './Card.tsx';

export function UndoNotice({
  children,
  onUndo,
}: {
  children: ReactNode;
  onUndo: () => void;
}): React.JSX.Element {
  return (
    <Card tone="muted" xstyle={styles.notice}>
      <span>{children}</span>
      <Button variant="text" onClick={onUndo}>
        Undo
      </Button>
    </Card>
  );
}

const styles = stylex.create({
  notice: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'calc(var(--spacing) * 3)',
    paddingLeft: 'calc(var(--spacing) * 4)',
    paddingRight: 'calc(var(--spacing) * 4)',
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
  },
});
