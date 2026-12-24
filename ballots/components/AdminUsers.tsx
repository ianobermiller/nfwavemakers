import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import { ListTableRow, ListTableCell, ListTable } from './ui/ListTable.tsx';
import { useState } from 'react';
import { MoreActionsButton } from './ui/MoreActionsButton.tsx';
import * as Dialog from '@radix-ui/react-dialog';
import * as Popover from '@radix-ui/react-popover';
import { dialogStyles } from './ui/Card.tsx';
import { headingStyles } from './ui/Heading.tsx';
import { mutedClass } from './ui/Muted.tsx';
import {
  approveUser,
  createAccounts,
  type CreateAccountResult,
  setDebatePartner,
  setUserArchived,
  updateMember,
} from '../data/api.ts';
import type { User } from '../data/model.ts';
import { errorMessage } from '../data/pocketbase.ts';
import { useAppUser } from '../hooks/auth.tsx';
import { useUsers } from '../hooks/data.ts';
import { parseAccountCsv } from '../lib/accountCsv.ts';
import { fuzzyRank } from '../lib/fuzzySearch.ts';
import {
  STUDENT_CATEGORIES,
  STUDENT_CATEGORY_LABELS,
  parseStudentCategory,
  type Role,
  type StudentCategory,
} from '../types.ts';
import { PageLayout } from '@/site/PageLayout.tsx';
import { UserPicker } from './UserPicker.tsx';
import { Input } from './ui/Input.tsx';
import { SearchInput } from './ui/SearchInput.tsx';
import { Select } from './ui/Select.tsx';
import { SegmentedControl } from './ui/SegmentedControl.tsx';

const ROLE_OPTIONS: {
  value: Role;
  label: string;
}[] = [
  {
    value: 'student',
    label: 'Student',
  },
  {
    value: 'parent',
    label: 'Parent / Judge',
  },
  {
    value: 'admin',
    label: 'Admin',
  },
];
type UserListView = Role | 'pending' | 'archived';
const USER_LIST_VIEWS: {
  value: UserListView;
  label: string;
}[] = [
  {
    value: 'pending',
    label: 'Pending',
  },
  {
    value: 'student',
    label: 'Students',
  },
  {
    value: 'parent',
    label: 'Parents',
  },
  {
    value: 'admin',
    label: 'Admins',
  },
  {
    value: 'archived',
    label: 'Archived',
  },
];
const EMPTY_COPY: Record<UserListView, string> = {
  pending: 'No pending sign-ups.',
  student: 'No students yet.',
  parent: 'No parents yet.',
  admin: 'No admins yet.',
  archived: 'No archived users.',
};
function isPendingUser(user: User): boolean {
  return !user.archived && !user.approved;
}

function roleFromSelect(value: string): Role {
  if (value === 'admin' || value === 'parent' || value === 'student') return value;
  return 'student';
}

function roleLabel(role: Role): string {
  return ROLE_OPTIONS.find((option) => option.value === role)?.label ?? role;
}

export function AdminUsers(): React.JSX.Element {
  const allUsersLive = useUsers(true);
  const [view, setView] = useState<UserListView>('pending');
  const [query, setQuery] = useState('');
  const me = useAppUser();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editUserId, setEditUserId] = useState<string | null>(null);
  // Active and archived load together so tab switches filter without a refetch.
  const allUsers = allUsersLive.read();
  const visibleUsers = allUsers.filter((u) => {
    if (view === 'archived') return u.archived;
    if (view === 'pending') return isPendingUser(u);
    return !u.archived && u.approved && u.role === view;
  });
  const listedUsers = fuzzyRank(visibleUsers, query, (user) => [user.name ?? '', user.email ?? '']);
  const searching = query.trim().length > 0;
  const showUserTypes = view === 'pending' || view === 'archived';
  const showUserStatuses = listedUsers.some((user) => !user.emailVerified && !user.archived);
  const showUserDetails = showUserTypes || view === 'student' || showUserStatuses;
  const userDetailsHeading = showUserTypes
    ? 'Type / Status'
    : view === 'student'
      ? showUserStatuses
        ? 'Category / Status'
        : 'Category'
      : 'Status';
  async function toggleArchived(userId: string, archived: boolean): Promise<void> {
    setPendingId(userId);
    setError('');
    try {
      await setUserArchived(userId, archived);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to update user');
    } finally {
      setPendingId(null);
    }
  }
  async function approve(user: User): Promise<void> {
    if (!user.name?.trim() || !user.role) return;
    setPendingId(user.id);
    setError('');
    try {
      // Students who never picked a category are admitted as speech-only.
      await approveUser(user.id, user.role === 'student' && !user.category ? 'speech' : undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to approve user');
    } finally {
      setPendingId(null);
    }
  }
  return (
    <PageLayout adminSection="admin-users" title="Manage Users">
      <div {...stylex.props(styles.pageHeader)}>
        <h1 {...stylex.props(styles.pageTitle)}>Manage Users</h1>
        <button
          {...stylex.props(styles.createButton)}
          onClick={() => setCreateOpen(true)}
          type="button"
        >
          Create accounts
        </button>
      </div>
      <div {...stylex.props(styles.controls)}>
        <SegmentedControl
          label="User list"
          options={USER_LIST_VIEWS}
          value={view}
          onChange={setView}
        />
        <div {...stylex.props(styles.searchControls)}>
          <SearchInput
            aria-label="Search users"
            xstyle={styles.searchInput}
            onValueChange={setQuery}
            placeholder="Search name or email"
            value={query}
          />
        </div>
      </div>
      {error && <p {...stylex.props(styles.errorMessage)}>{error}</p>}
      {listedUsers.length === 0 && (
        <p {...stylex.props(styles.emptyMessage)}>
          {searching ? `No matches for "${query.trim()}".` : EMPTY_COPY[view]}
        </p>
      )}
      <ListTable
        label="Users"
        columns={[
          {
            label: 'Name / Email',
          },
          ...(showUserDetails
            ? [
                {
                  label: userDetailsHeading,
                },
              ]
            : []),
          {
            label: 'Created',
          },
          {
            label: 'Actions',
            xstyle: view === 'pending' ? styles.pendingTable : styles.usersTable,
          },
        ]}
      >
        {listedUsers.map((u) => {
          const isMe = me?.id === u.id;
          const busy = pendingId === u.id;
          const pending = !u.approved && !u.archived;
          const canApprove = Boolean(u.name?.trim() && u.role);
          const approveHint = !u.name?.trim()
            ? 'Add a name before approving'
            : !u.role
              ? 'Choose a role before approving'
              : undefined;
          return (
            <ListTableRow key={u.id} xstyle={u.archived ? styles.archivedRow : null}>
              <ListTableCell xstyle={styles.identityCell}>
                <div {...stylex.props(styles.identity)}>
                  <div {...stylex.props(styles.userText)}>
                    <div {...stylex.props(styles.nameRow)}>
                      <span {...stylex.props(styles.userName)}>{u.name?.trim() || 'Unnamed'}</span>
                      <span {...stylex.props(styles.email)} title={u.email}>
                        {u.email ?? 'no email'}
                      </span>
                    </div>
                  </div>
                </div>
              </ListTableCell>
              {showUserDetails && (
                <ListTableCell>
                  <div {...stylex.props(styles.userDetails)}>
                    {u.archived && <span {...stylex.props(styles.archivedBadge)}>archived</span>}
                    {!u.emailVerified && !u.archived && (
                      <span {...stylex.props(styles.unverifiedBadge)}>email unverified</span>
                    )}
                    {showUserTypes && u.role && (
                      <span {...stylex.props(styles.unverifiedBadge)}>{roleLabel(u.role)}</span>
                    )}
                    {!pending && u.role === 'student' && (
                      <div {...stylex.props(styles.studentDetails)}>
                        <span {...stylex.props(styles.studentCategory)}>
                          {STUDENT_CATEGORY_LABELS[u.category ?? 'speech']}
                        </span>
                        {u.approved && (u.category === 'tp' || u.partnerId) && (
                          <span {...stylex.props(styles.partnerName)}>
                            {partnerLabel(u, allUsers)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </ListTableCell>
              )}
              <ListTableCell xstyle={styles.actionsCell}>
                {u.created ? (
                  <time
                    dateTime={new Date(u.created).toISOString()}
                    title={new Date(u.created).toLocaleString()}
                  >
                    {new Date(u.created).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </time>
                ) : (
                  <span title="Creation date unavailable">—</span>
                )}
              </ListTableCell>
              <ListTableCell>
                <div {...stylex.props(styles.rowActions)}>
                  {!isMe && pending && (
                    <button
                      {...stylex.props(styles.approveButton)}
                      disabled={busy || !canApprove}
                      onClick={() => void approve(u)}
                      title={approveHint}
                      type="button"
                    >
                      {busy ? 'Saving…' : 'Approve'}
                    </button>
                  )}
                  {!isMe && (
                    <UserRowMenu
                      archived={u.archived}
                      busy={busy}
                      name={u.name ?? u.email ?? 'user'}
                      onEdit={() => setEditUserId(u.id)}
                      onToggleArchived={() => void toggleArchived(u.id, !u.archived)}
                    />
                  )}
                </div>
              </ListTableCell>
            </ListTableRow>
          );
        })}
      </ListTable>

      <CreateAccountsDialog open={createOpen} onOpenChange={setCreateOpen} />
      <EditUserDialog
        user={allUsers.find((user) => user.id === editUserId) ?? null}
        users={allUsers}
        onOpenChange={(open) => {
          if (!open) setEditUserId(null);
        }}
      />
    </PageLayout>
  );
}

function partnerLabel(student: User, users: User[]): string {
  if (!student.partnerId) return 'No Partner';
  const partner = users.find((user) => user.id === student.partnerId);
  if (!partner) return 'Debate partner set';
  const name = partner.name ?? partner.email ?? 'Unnamed';
  return partner.archived ? `${name} (archived)` : name;
}

function CreateAccountsDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}): React.JSX.Element {
  const [mode, setMode] = useState<'single' | 'csv'>('single');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('student');
  const [csvText, setCsvText] = useState('');
  const [csvFileName, setCsvFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<CreateAccountResult[] | null>(null);
  const [csvIssues, setCsvIssues] = useState<
    {
      line: number;
      reason: string;
    }[]
  >([]);
  function resetForm(): void {
    setName('');
    setEmail('');
    setRole('student');
    setCsvText('');
    setCsvFileName('');
    setError('');
    setResults(null);
    setCsvIssues([]);
    setBusy(false);
    setMode('single');
  }
  async function onFile(file: File | undefined): Promise<void> {
    if (!file) return;
    setCsvFileName(file.name);
    setCsvText(await file.text());
    setResults(null);
    setCsvIssues([]);
    setError('');
  }
  async function submit(): Promise<void> {
    setBusy(true);
    setError('');
    setResults(null);
    setCsvIssues([]);
    try {
      if (mode === 'single') {
        const created = await createAccounts([
          {
            name,
            email,
            role,
          },
        ]);
        setResults(created);
        if (created[0]?.status === 'created' || created[0]?.status === 'linked') {
          setName('');
          setEmail('');
        }
      } else {
        const parsed = parseAccountCsv(csvText, role);
        setCsvIssues(parsed.issues);
        if (parsed.rows.length === 0) {
          setError(
            parsed.issues.length > 0
              ? 'No valid rows to create. Fix the issues below.'
              : 'CSV is empty. Add rows with name and email.',
          );
          return;
        }
        const created = await createAccounts(
          parsed.rows.map((row) => ({
            name: row.name,
            email: row.email,
            role: row.role ?? role,
          })),
        );
        setResults(created);
      }
    } catch (cause: unknown) {
      setError(errorMessage(cause, 'Could not create accounts'));
    } finally {
      setBusy(false);
    }
  }
  const parsedPreview =
    mode === 'csv' && csvText
      ? parseAccountCsv(csvText, role)
      : {
          rows: [],
          issues: [],
        };
  const canSubmit =
    mode === 'single'
      ? name.trim().length > 0 && email.trim().length > 0
      : parsedPreview.rows.length > 0;
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) resetForm();
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay {...stylex.props(styles.dialogOverlay)} />
        <Dialog.Content
          {...stylex.props(dialogStyles(styles.createDialog))}
          style={{
            maxHeight: 'min(40rem, calc(100dvh - 2rem))',
          }}
        >
          <div>
            <Dialog.Title {...stylex.props(headingStyles('card'))}>Create accounts</Dialog.Title>
            <Dialog.Description {...stylex.props(mutedClass('sm', styles.dialogDescription))}>
              People can sign in later with an email code. Nothing is emailed when you create an
              account.
            </Dialog.Description>
          </div>

          <div {...stylex.props(styles.modeTabs)} role="tablist" aria-label="Create mode">
            {(
              [
                ['single', 'One person'],
                ['csv', 'CSV bulk'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={mode === value}
                {...stylex.props(
                  styles.modeTab,
                  mode === value ? styles.activeMode : styles.inactiveMode,
                )}
                onClick={() => {
                  setMode(value);
                  setResults(null);
                  setError('');
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="create-role">Type</label>
            <Select
              id="create-role"
              value={role}
              onChange={(e) => setRole(roleFromSelect(e.target.value))}
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
            {mode === 'csv' && (
              <p {...stylex.props(styles.csvRoleHint)}>
                Default for rows without a role column. A CSV <code>role</code> column overrides
                this per row.
              </p>
            )}
          </div>

          {mode === 'single' ? (
            <>
              <div>
                <label htmlFor="create-name">Full name</label>
                <Input
                  id="create-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Smith"
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="create-email">Email</label>
                <Input
                  id="create-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@example.com"
                />
              </div>
            </>
          ) : (
            <div {...stylex.props(styles.accountFields)}>
              <div>
                <label htmlFor="create-csv">CSV file</label>
                <Input
                  id="create-csv"
                  type="file"
                  accept=".csv,text/csv"
                  onChange={(e) => void onFile(e.target.files?.[0])}
                />
                <p {...stylex.props(styles.csvRoleHint)}>
                  Columns: <code>name</code>, <code>email</code>, optional <code>role</code>.
                  {csvFileName ? ` Loaded ${csvFileName}.` : ''}
                </p>
              </div>
              <div>
                <label htmlFor="create-csv-text">Or paste CSV</label>
                <textarea
                  id="create-csv-text"
                  {...stylex.props(styles.csvInput)}
                  value={csvText}
                  onChange={(e) => {
                    setCsvText(e.target.value);
                    setCsvFileName('');
                    setResults(null);
                    setCsvIssues([]);
                  }}
                  placeholder={
                    'name,email,role\nAlice Student,alice@example.com\nBob Judge,bob@example.com,parent'
                  }
                />
              </div>
              {csvText.trim() && (
                <div {...stylex.props(styles.csvSummary)}>
                  <p {...stylex.props(styles.actionsCell)}>
                    {parsedPreview.rows.length} ready
                    {parsedPreview.issues.length > 0
                      ? `, ${parsedPreview.issues.length} row issue${parsedPreview.issues.length === 1 ? '' : 's'}`
                      : ''}
                  </p>
                  {(parsedPreview.rows.length > 0 || parsedPreview.issues.length > 0) &&
                    !results && (
                      <div {...stylex.props(styles.importPreview)}>
                        <ul {...stylex.props(styles.previewList)}>
                          {parsedPreview.rows.map((row) => (
                            <li
                              key={`preview-${row.line}-${row.email}`}
                              {...stylex.props(styles.previewRow, styles.importDivider)}
                            >
                              {row.name} ({row.email}) as {row.role}
                            </li>
                          ))}
                          {parsedPreview.issues.map((issue) => (
                            <li
                              key={`preview-issue-${issue.line}-${issue.reason}`}
                              {...stylex.props(styles.previewIssue, styles.importDivider)}
                            >
                              Line {issue.line}: {issue.reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                </div>
              )}
            </div>
          )}

          {error && <p {...stylex.props(styles.submitError)}>{error}</p>}

          {(csvIssues.length > 0 || (results && results.length > 0)) && (
            <div {...stylex.props(styles.importPreview)}>
              <ul {...stylex.props(styles.importResults)}>
                {csvIssues.map((issue) => (
                  <li
                    key={`issue-${issue.line}-${issue.reason}`}
                    {...stylex.props(styles.previewIssue, styles.importDivider)}
                  >
                    Line {issue.line}: {issue.reason}
                  </li>
                ))}
                {(results ?? []).map((result) => (
                  <li
                    key={`${result.status}-${result.email}-${result.name}`}
                    {...stylex.props(
                      styles.importResult,
                      styles.importDivider,
                      result.status === 'created' || result.status === 'linked'
                        ? styles.successResult
                        : result.status === 'skipped'
                          ? styles.skippedResult
                          : styles.failedResult,
                    )}
                  >
                    {result.status === 'created' && (
                      <>
                        Created an account for {result.name} ({result.email}) as {result.role}
                      </>
                    )}
                    {result.status === 'linked' && (
                      <>
                        Added a club role for {result.name} ({result.email}) on the existing sign-in
                        as {result.role}
                      </>
                    )}
                    {result.status === 'skipped' && (
                      <>
                        Skipped {result.name || result.email}: {result.reason}
                      </>
                    )}
                    {result.status === 'invalid' && (
                      <>
                        {result.name || result.email}: {result.reason}
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div {...stylex.props(styles.dialogActions)}>
            <Dialog.Close {...stylex.props(styles.closeButton)} type="button">
              Close
            </Dialog.Close>
            <button
              {...stylex.props(styles.submitButton)}
              disabled={busy || !canSubmit}
              onClick={() => void submit()}
              type="button"
            >
              {busy ? 'Creating…' : mode === 'single' ? 'Create account' : 'Create accounts'}
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function EditUserDialog({
  onOpenChange,
  user,
  users,
}: {
  onOpenChange: (open: boolean) => void;
  user: User | null;
  users: User[];
}): React.JSX.Element {
  return (
    <Dialog.Root open={user !== null} onOpenChange={onOpenChange}>
      {user && (
        <EditUserForm key={user.id} user={user} users={users} onClose={() => onOpenChange(false)} />
      )}
    </Dialog.Root>
  );
}

function EditUserForm({
  onClose,
  user,
  users,
}: {
  onClose: () => void;
  user: User;
  users: User[];
}): React.JSX.Element {
  const [name, setName] = useState(user.name ?? '');
  const [role, setRole] = useState<Role | ''>(user.role ?? '');
  const [category, setCategory] = useState<StudentCategory>(user.category ?? 'speech');
  const [partnerId, setPartnerId] = useState(user.partnerId ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const canSave = Boolean(name.trim() && role);
  // Partner is only meaningful once the student is in the club; pending accounts skip it.
  const showPartner = role === 'student' && user.approved;
  const partnerChoices = users.filter(
    (candidate) =>
      candidate.role === 'student' &&
      candidate.id !== user.id &&
      (!candidate.archived || candidate.id === user.partnerId),
  );
  const partnerOptions = partnerChoices.map((choice) => {
    const label = choice.name ?? choice.email ?? 'Unnamed';
    return {
      id: choice.id,
      name: choice.archived ? `${label} (archived)` : label,
    };
  });
  const partnerAvatarURLs = Object.fromEntries(
    partnerChoices
      .filter(
        (
          choice,
        ): choice is typeof choice & {
          avatarUrl: string;
        } => choice.avatarUrl != null,
      )
      .map((choice) => [choice.id, choice.avatarUrl]),
  );
  async function save(): Promise<void> {
    if (!role) return;
    setBusy(true);
    setError('');
    try {
      const nextPartnerId = showPartner ? partnerId : '';
      const partnerChanged = nextPartnerId !== (user.partnerId ?? '');
      // Partner writes only see students, so clear the link before a role change away.
      const leavingStudent = user.role === 'student' && role !== 'student';
      if (partnerChanged && leavingStudent) {
        await setDebatePartner(user.id, '');
      }
      await updateMember(user.id, {
        name,
        role,
        ...(role === 'student'
          ? {
              category,
            }
          : {}),
      });
      if (partnerChanged && !leavingStudent) {
        await setDebatePartner(user.id, nextPartnerId);
      }
      onClose();
    } catch (cause: unknown) {
      setError(errorMessage(cause, 'Could not save user'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog.Portal>
      <Dialog.Overlay {...stylex.props(styles.dialogOverlay)} />
      <Dialog.Content
        {...stylex.props(dialogStyles(showPartner ? styles.partnerDialog : undefined))}
      >
        <div>
          <Dialog.Title {...stylex.props(headingStyles('card'))}>Edit user</Dialog.Title>
          <Dialog.Description {...stylex.props(mutedClass('sm', styles.dialogDescription))}>
            {user.email ?? 'This account'}
          </Dialog.Description>
        </div>
        <div>
          <label htmlFor="edit-user-name">Full name</label>
          <Input
            id="edit-user-name"
            disabled={busy}
            onChange={(event) => setName(event.target.value)}
            placeholder="Full name"
            type="text"
            value={name}
          />
        </div>
        <div>
          <label htmlFor="edit-user-role">Role</label>
          <Select
            id="edit-user-role"
            disabled={busy}
            onChange={(event) => {
              const next = roleFromSelect(event.target.value);
              setRole(next);
            }}
            value={role}
          >
            {!role && (
              <option disabled value="">
                Choose role
              </option>
            )}
            {ROLE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
        {role === 'student' && (
          <div>
            <label htmlFor="edit-user-category">Category</label>
            <Select
              id="edit-user-category"
              disabled={busy}
              onChange={(event) => {
                const next = parseStudentCategory(event.target.value);
                if (next) setCategory(next);
              }}
              value={category}
            >
              {STUDENT_CATEGORIES.map((value) => (
                <option key={value} value={value}>
                  {STUDENT_CATEGORY_LABELS[value]}
                </option>
              ))}
            </Select>
          </div>
        )}
        {showPartner && (
          <div>
            <label htmlFor="edit-user-partner">Debate partner</label>
            <p {...stylex.props(mutedClass('sm', styles.partnerHint))}>
              They become each other&apos;s regular partner. A debate can still use a different
              teammate.
            </p>
            <UserPicker
              optionsLabel="Students"
              id="edit-user-partner"
              value={partnerId}
              onChange={setPartnerId}
              users={partnerOptions}
              avatarURLs={partnerAvatarURLs}
              disabled={busy}
            />
          </div>
        )}
        {error && <p {...stylex.props(styles.submitError)}>{error}</p>}
        <div {...stylex.props(styles.dialogActions)}>
          <Dialog.Close {...stylex.props(styles.closeButton)} type="button">
            Cancel
          </Dialog.Close>
          <button
            {...stylex.props(styles.submitButton)}
            disabled={busy || !canSave}
            onClick={() => void save()}
            type="button"
          >
            {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}

function UserRowMenu({
  archived,
  busy,
  name,
  onEdit,
  onToggleArchived,
}: {
  archived: boolean;
  busy: boolean;
  name: string;
  onEdit: () => void;
  onToggleArchived: () => void;
}): React.JSX.Element {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <MoreActionsButton aria-label={`Actions for ${name}`} disabled={busy} />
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
            disabled={busy}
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
            {...stylex.props(styles.editButton)}
            disabled={busy}
            onClick={() => {
              setOpen(false);
              onToggleArchived();
            }}
            role="menuitem"
            type="button"
          >
            {busy ? 'Saving…' : archived ? 'Unarchive' : 'Archive'}
          </button>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

const styles = stylex.create({
  importDivider: {
    borderBottomStyle: 'solid',
    borderBottomWidth: { default: 1, ':last-child': 0 },
    borderColor: {
      default: 'var(--color-slate-100)',
      '@media (prefers-color-scheme: dark)': 'var(--color-slate-700)',
    },
  },
  pageHeader: {
    marginBottom: 'calc(var(--spacing) * 4)',
    display: 'flex',
    flexDirection: {
      default: 'column',
      '@media (width >= 40rem)': 'row',
    },
    gap: 'calc(var(--spacing) * 3)',
    alignItems: {
      default: null,
      '@media (width >= 40rem)': 'flex-start',
    },
    justifyContent: {
      default: null,
      '@media (width >= 40rem)': 'space-between',
    },
  },
  pageTitle: {
    fontSize: 'var(--text-lg)',
    lineHeight: 'var(--style-leading, var(--text-lg--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.text,
  },
  createButton: {
    display: 'inline-flex',
    height: {
      default: 'calc(var(--spacing) * 11)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 9)',
    },
    width: {
      default: '100%',
      '@media (width >= 40rem)': 'auto',
    },
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 'var(--radius-lg)',
    backgroundColor: {
      default: colors.brand,
      '@media (hover: hover)': {
        default: null,
        ':enabled:hover': 'var(--color-nf-blue-mid)',
      },
    },
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--color-white)',
    opacity: {
      default: null,
      ':disabled': '50%',
    },
    flexShrink: {
      default: null,
      '@media (width >= 40rem)': 0,
    },
  },
  controls: {
    marginBottom: 'calc(var(--spacing) * 5)',
    display: 'flex',
    flexDirection: {
      default: 'column',
      '@media (width >= 40rem)': 'row',
    },
    gap: 'calc(var(--spacing) * 3)',
    flexWrap: {
      default: null,
      '@media (width >= 40rem)': 'wrap',
    },
    alignItems: {
      default: null,
      '@media (width >= 40rem)': 'center',
    },
  },
  searchControls: {
    width: '100%',
    minWidth: {
      default: 'calc(var(--spacing) * 0)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 48)',
    },
    flex: '1',
  },
  searchInput: {
    height: 'calc(var(--spacing) * 12)',
  },
  errorMessage: {
    marginBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: 'var(--color-red-600)',
  },
  emptyMessage: {
    paddingTop: 'calc(var(--spacing) * 12)',
    paddingBottom: 'calc(var(--spacing) * 12)',
    textAlign: 'center',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textPlaceholder,
  },
  pendingTable: {
    width: {
      default: 'calc(var(--spacing) * 28)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 40)',
    },
    fontSize: {
      default: null,
      '@media (width < 40rem)': '0px',
    },
  },
  usersTable: {
    width: 'calc(var(--spacing) * 10)',
    fontSize: {
      default: null,
      '@media (width < 40rem)': '0px',
    },
  },
  archivedRow: {
    opacity: '70%',
  },
  identityCell: {
    width: {
      default: '100%',
      '@media (width >= 40rem)': 'auto',
    },
    maxWidth: 'calc(var(--spacing) * 0)',
  },
  identity: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 'calc(var(--spacing) * 3)',
  },
  userText: {
    minWidth: 'calc(var(--spacing) * 0)',
  },
  nameRow: {
    display: 'flex',
    minWidth: 'calc(var(--spacing) * 0)',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 0.5)',
  },
  userName: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    overflowWrap: 'break-word',
    color: colors.text,
  },
  email: {
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    color: colors.textMuted,
  },
  userDetails: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: 'calc(var(--spacing) * 1.5)',
  },
  archivedBadge: {
    borderRadius: 'calc(infinity * 1px)',
    backgroundColor: colors.warningSurface,
    paddingLeft: 'calc(var(--spacing) * 2)',
    paddingRight: 'calc(var(--spacing) * 2)',
    paddingTop: 'calc(var(--spacing) * 0.5)',
    paddingBottom: 'calc(var(--spacing) * 0.5)',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    fontWeight: 'var(--font-weight-medium)',
    whiteSpace: 'nowrap',
    color: colors.warning,
  },
  unverifiedBadge: {
    borderRadius: 'calc(infinity * 1px)',
    backgroundColor: colors.surfaceHover,
    paddingLeft: 'calc(var(--spacing) * 2)',
    paddingRight: 'calc(var(--spacing) * 2)',
    paddingTop: 'calc(var(--spacing) * 0.5)',
    paddingBottom: 'calc(var(--spacing) * 0.5)',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    fontWeight: 'var(--font-weight-medium)',
    whiteSpace: 'nowrap',
    color: colors.textSecondary,
  },
  studentDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 1)',
  },
  studentCategory: {
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.textLabel,
  },
  partnerName: {
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    overflowWrap: 'break-word',
    color: colors.textMuted,
  },
  actionsCell: {
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    color: colors.textMuted,
  },
  rowActions: {
    display: 'flex',
    flexDirection: {
      default: 'column',
      '@media (width >= 40rem)': 'row',
    },
    alignItems: {
      default: 'flex-end',
      '@media (width >= 40rem)': 'center',
    },
    gap: 'calc(var(--spacing) * 1)',
  },
  approveButton: {
    display: 'inline-flex',
    height: {
      default: 'calc(var(--spacing) * 11)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 9)',
    },
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 'var(--radius-lg)',
    backgroundColor: {
      default: colors.brand,
      '@media (hover: hover)': {
        default: null,
        ':enabled:hover': 'var(--color-nf-blue-mid)',
      },
    },
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    whiteSpace: 'nowrap',
    color: 'var(--color-white)',
    cursor: {
      default: null,
      ':disabled': 'not-allowed',
    },
    opacity: {
      default: null,
      ':disabled': '50%',
    },
  },
  dialogOverlay: {
    position: 'fixed',
    inset: 'calc(var(--spacing) * 0)',
    zIndex: 40,
    backgroundColor: 'var(--color-black-a50)',
  },
  createDialog: {
    maxHeight: 'min(40rem, calc(100vh - 2rem))',
    overflowY: 'auto',
  },
  dialogDescription: {
    marginTop: 'calc(var(--spacing) * 1)',
  },
  modeTabs: {
    display: 'flex',
    gap: 'calc(var(--spacing) * 2)',
  },
  activeMode: {
    borderColor: colors.brand,
    backgroundColor: colors.surfaceSelected,
    color: colors.text,
  },
  inactiveMode: {
    borderColor: colors.borderHover,
    color: colors.textSecondary,
  },
  modeTab: {
    borderRadius: 'var(--radius-lg)',
    borderStyle: 'solid',
    borderWidth: '2px',
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 1.5)',
    paddingBottom: 'calc(var(--spacing) * 1.5)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    transitionProperty:
      'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --style-gradient-from, --style-gradient-via, --style-gradient-to',
    transitionTimingFunction: 'var(--style-ease, var(--default-transition-timing-function))',
    transitionDuration: 'var(--style-duration, var(--default-transition-duration))',
  },
  csvRoleHint: {
    marginTop: 'calc(var(--spacing) * 1.5)',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    color: colors.textMuted,
  },
  accountFields: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 3)',
  },
  csvInput: {
    minHeight: 'calc(var(--spacing) * 28)',
    width: '100%',
    borderRadius: 'var(--radius-lg)',
    borderStyle: 'solid',
    borderWidth: '2px',
    borderColor: {
      default: colors.border,
      ':focus': 'var(--color-nf-accent)',
    },
    backgroundColor: colors.surface,
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2.5)',
    paddingBottom: 'calc(var(--spacing) * 2.5)',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textStrong,
    transitionProperty:
      'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --style-gradient-from, --style-gradient-via, --style-gradient-to',
    transitionTimingFunction: 'var(--style-ease, var(--default-transition-timing-function))',
    transitionDuration: 'var(--style-duration, var(--default-transition-duration))',
    outlineStyle: 'none',
  },
  csvSummary: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 2)',
  },
  importPreview: {
    overflow: 'hidden',
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: colors.border,
  },
  previewList: {
    maxHeight: 'calc(var(--spacing) * 40)',
    overflowY: 'auto',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
  },
  previewRow: {
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
    color: colors.textLabel,
  },
  previewIssue: {
    backgroundColor: colors.warningTint,
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
    color: colors.warning,
  },
  submitError: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: 'var(--color-red-600)',
  },
  importResults: {
    maxHeight: 'calc(var(--spacing) * 48)',
    overflowY: 'auto',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
  },
  successResult: {
    color: colors.affirmative,
  },
  skippedResult: {
    color: colors.warning,
  },
  failedResult: {
    color: colors.errorStrong,
  },
  importResult: {
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
  },
  dialogActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 'calc(var(--spacing) * 2)',
    paddingTop: 'calc(var(--spacing) * 1)',
  },
  closeButton: {
    borderRadius: 'var(--radius-lg)',
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.textSecondary,
    backgroundColor: {
      default: null,
      '@media (hover: hover)': {
        default: null,
        ':enabled:hover': colors.surfaceHover,
      },
    },
  },
  submitButton: {
    borderRadius: 'var(--radius-lg)',
    backgroundColor: {
      default: colors.brand,
      '@media (hover: hover)': {
        default: null,
        ':enabled:hover': 'var(--color-nf-blue-mid)',
      },
    },
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--color-white)',
    cursor: {
      default: null,
      ':disabled': 'not-allowed',
    },
    opacity: {
      default: null,
      ':disabled': '50%',
    },
  },
  partnerDialog: {
    overflow: 'visible',
  },
  partnerHint: {
    marginBottom: 'calc(var(--spacing) * 2)',
  },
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
    cursor: {
      default: null,
      ':disabled': 'not-allowed',
    },
    opacity: {
      default: null,
      ':disabled': '50%',
    },
  },
});
