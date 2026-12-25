import { useState } from 'react';
import { MoreActionsButton } from './ui/MoreActionsButton.tsx';
import * as Popover from '@radix-ui/react-popover';
import { navigate } from '@/hooks/useHashRoute.ts';
import type { Debate } from '../data/model.ts';
import { DebateRow } from './DebateRow.tsx';
import { UndoNotice } from './ui/UndoNotice.tsx';

export interface DebateDeletePayload {
  id: string;
  ballotIds: string[];
  ballotCount: number;
}

export function AdminDebateItem({
  debateId,
  debate,
  onDelete,
}: {
  debateId: string;
  debate?: Debate | undefined;
  onDelete: () => void;
}): React.JSX.Element {
  return (
    <DebateRow
      id={`manage-debate-${debateId}`}
      debateId={debateId}
      debate={debate}
      onClick={() => navigate(`admin/${debateId}`)}
      actions={
        <DebateActionsMenu onEdit={() => navigate(`admin/${debateId}`)} onDelete={onDelete} />
      }
    />
  );
}

function DebateActionsMenu({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}): React.JSX.Element {
  const [open, setOpen] = useState(false);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <MoreActionsButton aria-label="Debate actions" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          className="z-50 min-w-36 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg overflow-hidden"
          role="menu"
          sideOffset={4}
        >
          <button
            className="w-full text-left px-3 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 enabled:hover:bg-slate-50 enabled:dark:hover:bg-slate-700"
            onClick={() => {
              setOpen(false);
              onEdit();
            }}
            role="menuitem"
            type="button"
          >
            Edit
          </button>
          <button
            className="w-full text-left px-3 py-2.5 text-sm font-semibold text-red-600 dark:text-red-400 enabled:hover:bg-slate-50 enabled:dark:hover:bg-slate-700"
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
            role="menuitem"
            type="button"
          >
            Delete
          </button>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function UndoDebateRow({
  payload,
  onUndo,
}: {
  payload: DebateDeletePayload;
  onUndo: () => void;
}): React.JSX.Element {
  const ballotNote =
    payload.ballotCount > 0
      ? ` and ${payload.ballotCount} ballot${payload.ballotCount !== 1 ? 's' : ''}`
      : '';
  return (
    <tr>
      <td colSpan={4}>
        <UndoNotice onUndo={onUndo}>Debate{ballotNote} deleted.</UndoNotice>
      </td>
    </tr>
  );
}
