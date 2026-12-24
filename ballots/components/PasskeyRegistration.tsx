import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import { ContentSkeleton } from '@/ContentSkeleton.tsx';
import { useEffect, useState } from 'react';
import {
  isPasskeyCanceled,
  listPasskeys,
  passkeysUsable,
  registerPasskey,
  removePasskey,
  type SavedPasskey,
} from '../data/passkeys.ts';
import { errorMessage } from '../data/pocketbase.ts';

type PasskeyList =
  | {
      kind: 'loading';
    }
  | {
      kind: 'error';
      message: string;
    }
  | {
      kind: 'ready';
      items: SavedPasskey[];
    };
async function loadPasskeyList(): Promise<PasskeyList> {
  try {
    return {
      kind: 'ready',
      items: await listPasskeys(),
    };
  } catch (cause: unknown) {
    return {
      kind: 'error',
      message: errorMessage(cause, 'Could not load your passkeys'),
    };
  }
}

export function PasskeyRegistration(): React.JSX.Element {
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState<'register' | 'remove' | null>(null);
  const [supported, setSupported] = useState(false);
  const [list, setList] = useState<PasskeyList>({
    kind: 'loading',
  });
  const [confirmId, setConfirmId] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    void passkeysUsable().then((usable) => {
      if (!cancelled) setSupported(usable);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => {
    let cancelled = false;
    void loadPasskeyList().then((result) => {
      if (!cancelled) setList(result);
    });
    return () => {
      cancelled = true;
    };
  }, []);
  async function reload(): Promise<void> {
    setList({
      kind: 'loading',
    });
    setList(await loadPasskeyList());
  }
  async function register(): Promise<void> {
    setBusy('register');
    setError('');
    setNotice('');
    setConfirmId(null);
    try {
      await registerPasskey();
      setNotice('Passkey added. You can now use it to sign in.');
      await reload();
    } catch (cause: unknown) {
      if (isPasskeyCanceled(cause)) {
        setNotice('Passkey setup canceled.');
      } else {
        setError(errorMessage(cause, 'Could not add your passkey'));
      }
    } finally {
      setBusy(null);
    }
  }
  async function remove(passkey: SavedPasskey): Promise<void> {
    setBusy('remove');
    setError('');
    setNotice('');
    try {
      await removePasskey(passkey.id);
      setList((current) =>
        current.kind === 'ready'
          ? {
              kind: 'ready',
              items: current.items.filter((item) => item.id !== passkey.id),
            }
          : current,
      );
      setConfirmId(null);
      setNotice(
        'Passkey removed from your account. You can also delete it from your device’s password manager.',
      );
    } catch (cause: unknown) {
      setError(errorMessage(cause, 'Could not remove your passkey'));
    } finally {
      setBusy(null);
    }
  }
  return (
    <section aria-labelledby="passkeys-heading" {...stylex.props(styles.section)}>
      <h2 id="passkeys-heading" {...stylex.props(styles.heading)}>
        Passkeys
      </h2>
      <p {...stylex.props(styles.description)}>
        {supported
          ? 'Use Face ID, Touch ID, or your device screen lock to sign in.'
          : 'You can manage saved passkeys here. To add one, use a browser with a device authenticator.'}
      </p>
      {list.kind === 'loading' && <ContentSkeleton label="Loading passkeys" />}
      {list.kind === 'error' && (
        <div {...stylex.props(styles.loadError)}>
          <p role="alert" {...stylex.props(styles.errorMessage)}>
            {list.message}
          </p>
          <button
            type="button"
            {...stylex.props(styles.retryButton)}
            onClick={() => {
              void reload();
            }}
          >
            Retry loading passkeys
          </button>
        </div>
      )}
      {list.kind === 'ready' &&
        (list.items.length === 0 ? (
          <p {...stylex.props(styles.emptyMessage)}>You haven’t added any passkeys yet.</p>
        ) : (
          <ul aria-label="Saved passkeys" {...stylex.props(styles.passkeyList)}>
            {list.items.map((passkey) => (
              <li key={passkey.id} {...stylex.props(styles.passkeyRow)}>
                <div {...stylex.props(styles.passkeyDetails)}>
                  <div {...stylex.props(styles.passkeyIdentity)}>
                    <p {...stylex.props(styles.providerName)}>{passkey.provider}</p>
                    <p {...stylex.props(styles.addedDate)}>
                      Added{' '}
                      <time dateTime={passkey.registeredAt}>
                        {new Date(passkey.registeredAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </time>
                    </p>
                    {passkey.rpid && <p {...stylex.props(styles.relyingParty)}>{passkey.rpid}</p>}
                  </div>
                  {confirmId !== passkey.id && (
                    <button
                      type="button"
                      disabled={busy !== null}
                      aria-label={`Remove ${passkey.provider}`}
                      {...stylex.props(styles.removeButton)}
                      onClick={() => {
                        setConfirmId(passkey.id);
                        setError('');
                        setNotice('');
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
                {confirmId === passkey.id && (
                  <div {...stylex.props(styles.confirmation)}>
                    <p {...stylex.props(styles.confirmationMessage)}>
                      Remove this passkey? It will no longer sign you in. You can still use your
                      password or an email code.
                    </p>
                    <div {...stylex.props(styles.confirmationActions)}>
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => setConfirmId(null)}
                        {...stylex.props(styles.cancelButton)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => void remove(passkey)}
                        {...stylex.props(styles.confirmRemoveButton)}
                      >
                        {busy === 'remove' ? 'Removing…' : 'Remove passkey'}
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ))}
      {error && (
        <p {...stylex.props(styles.registrationError)} role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p {...stylex.props(styles.registrationNotice)} role="status">
          {notice}
        </p>
      )}
      {supported && (
        <button
          {...stylex.props(styles.addButton)}
          disabled={busy !== null}
          onClick={() => void register()}
          type="button"
        >
          {busy === 'register' ? 'Adding passkey…' : 'Add a passkey'}
        </button>
      )}
    </section>
  );
}

const styles = stylex.create({
  section: {
    marginTop: 'calc(var(--spacing) * 1)',
    borderTopStyle: 'solid',
    borderTopWidth: '1px',
    borderColor: colors.border,
    paddingTop: 'calc(var(--spacing) * 5)',
  },
  heading: {
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.text,
  },
  description: {
    marginTop: 'calc(var(--spacing) * 1)',
    marginBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textMuted,
  },
  loadError: {
    marginBottom: 'calc(var(--spacing) * 3)',
  },
  errorMessage: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.error,
  },
  retryButton: {
    marginTop: 'calc(var(--spacing) * 2)',
    cursor: 'pointer',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.brand,
    textDecorationLine: 'underline',
  },
  emptyMessage: {
    marginBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textMuted,
  },
  passkeyList: {
    marginBottom: 'calc(var(--spacing) * 3)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 3)',
  },
  passkeyRow: {
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: colors.border,
    padding: 'calc(var(--spacing) * 3)',
  },
  passkeyDetails: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'calc(var(--spacing) * 3)',
  },
  passkeyIdentity: {
    minWidth: 'calc(var(--spacing) * 0)',
  },
  providerName: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.text,
  },
  addedDate: {
    marginTop: 'calc(var(--spacing) * 1)',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    color: colors.textMuted,
  },
  relyingParty: {
    marginTop: 'calc(var(--spacing) * 1)',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    wordBreak: 'break-all',
    color: colors.textMuted,
  },
  removeButton: {
    flexShrink: 0,
    cursor: 'pointer',
    padding: 'calc(var(--spacing) * 2)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.error,
    opacity: {
      default: null,
      ':disabled': '50%',
    },
  },
  confirmation: {
    marginTop: 'calc(var(--spacing) * 3)',
  },
  confirmationMessage: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textSecondary,
  },
  confirmationActions: {
    marginTop: 'calc(var(--spacing) * 3)',
    display: 'flex',
    gap: 'calc(var(--spacing) * 2)',
  },
  cancelButton: {
    flex: '1',
    cursor: 'pointer',
    borderRadius: 'var(--radius-lg)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: colors.borderStrong,
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.textLabel,
    opacity: {
      default: null,
      ':disabled': '50%',
    },
  },
  confirmRemoveButton: {
    flex: '1',
    cursor: 'pointer',
    borderRadius: 'var(--radius-lg)',
    backgroundColor: 'var(--color-red-700)',
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--color-white)',
    opacity: {
      default: null,
      ':disabled': '50%',
    },
  },
  registrationError: {
    marginBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.error,
  },
  registrationNotice: {
    marginBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.success,
  },
  addButton: {
    width: '100%',
    cursor: {
      default: 'pointer',
      ':disabled': 'not-allowed',
    },
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '2px',
    borderColor: colors.brand,
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.brand,
    transitionProperty:
      'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --style-gradient-from, --style-gradient-via, --style-gradient-to',
    transitionTimingFunction: 'var(--style-ease, var(--default-transition-timing-function))',
    transitionDuration: 'var(--style-duration, var(--default-transition-duration))',
    backgroundColor: {
      default: null,
      '@media (hover: hover)': {
        default: null,
        ':enabled:hover': colors.surfaceSelected,
      },
    },
    opacity: {
      default: null,
      ':disabled': '50%',
    },
  },
});
