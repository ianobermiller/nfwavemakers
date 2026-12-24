import { ListTableRow, ListTableCell } from './ui/ListTable.tsx';
import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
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
          {...stylex.props(styles.actionsMenu)}
          role="menu"
          sideOffset={4}
        >
          <button
            {...stylex.props(styles.editButton)}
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
            {...stylex.props(styles.deleteButton)}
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
    <ListTableRow>
      <ListTableCell colSpan={4}>
        <UndoNotice onUndo={onUndo}>Debate{ballotNote} deleted.</UndoNotice>
      </ListTableCell>
    </ListTableRow>
  );
}

const styles = stylex.create({
  actionsMenu: {
    zIndex: 50,
    minWidth: 'calc(var(--spacing) * 36)',
    overflow: 'hidden',
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: colors.border,
    backgroundColor: colors.surface,
    '--style-shadow':
      '0 10px 15px -3px var(--style-shadow-color, rgb(0 0 0 / 0.1)), 0 4px 6px -4px var(--style-shadow-color, rgb(0 0 0 / 0.1))',
    boxShadow:
      'var(--style-inset-shadow), var(--style-inset-ring-shadow), var(--style-ring-offset-shadow), var(--style-ring-shadow), var(--style-shadow)',
  },
  editButton: {
    width: '100%',
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2.5)',
    paddingBottom: 'calc(var(--spacing) * 2.5)',
    textAlign: 'left',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.textLabel,
    backgroundColor: {
      default: null,
      '@media (hover: hover)': {
        default: null,
        ':enabled:hover': 'var(--color-slate-50)',
      },
      '@media (prefers-color-scheme: dark)': {
        default: null,
        '@media (hover: hover)': {
          default: null,
          ':enabled:hover': 'var(--color-slate-700)',
        },
      },
    },
  },
  deleteButton: {
    width: '100%',
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2.5)',
    paddingBottom: 'calc(var(--spacing) * 2.5)',
    textAlign: 'left',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.error,
    backgroundColor: {
      default: null,
      '@media (hover: hover)': {
        default: null,
        ':enabled:hover': 'var(--color-slate-50)',
      },
      '@media (prefers-color-scheme: dark)': {
        default: null,
        '@media (hover: hover)': {
          default: null,
          ':enabled:hover': 'var(--color-slate-700)',
        },
      },
    },
  },
});
