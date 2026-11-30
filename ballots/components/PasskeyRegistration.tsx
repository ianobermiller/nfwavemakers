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
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; items: SavedPasskey[] };

async function loadPasskeyList(): Promise<PasskeyList> {
  try {
    return { kind: 'ready', items: await listPasskeys() };
  } catch (cause: unknown) {
    return { kind: 'error', message: errorMessage(cause, 'Could not load your passkeys') };
  }
}

function passkeyName(passkey: SavedPasskey): string {
  return `Passkey · ${passkey.id.slice(-6)}`;
}

export function PasskeyRegistration(): React.JSX.Element {
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState<'register' | 'remove' | null>(null);
  const [supported, setSupported] = useState(false);
  const [list, setList] = useState<PasskeyList>({ kind: 'loading' });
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
    setList({ kind: 'loading' });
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
          ? { kind: 'ready', items: current.items.filter((item) => item.id !== passkey.id) }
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
    <section
      aria-labelledby="passkeys-heading"
      className="border-t border-slate-200 dark:border-slate-700 pt-5 mt-1"
    >
      <h2 id="passkeys-heading" className="font-semibold text-slate-800 dark:text-slate-100">
        Passkeys
      </h2>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 mb-3">
        {supported
          ? 'Use Face ID, Touch ID, or your device screen lock to sign in.'
          : 'You can manage saved passkeys here. To add one, use a browser with a device authenticator.'}
      </p>
      {list.kind === 'loading' && (
        <p role="status" className="text-sm text-slate-500 dark:text-slate-400 mb-3">
          Loading passkeys…
        </p>
      )}
      {list.kind === 'error' && (
        <div className="mb-3">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {list.message}
          </p>
          <button
            type="button"
            className="mt-2 text-sm font-semibold text-nf-blue dark:text-nf-blue-d underline cursor-pointer"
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
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
            You haven’t added any passkeys yet.
          </p>
        ) : (
          <ul aria-label="Saved passkeys" className="flex flex-col gap-3 mb-3">
            {list.items.map((passkey) => (
              <li
                key={passkey.id}
                className="rounded-xl border border-slate-200 dark:border-slate-700 p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                      {passkeyName(passkey)}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Added{' '}
                      <time dateTime={passkey.registeredAt}>
                        {new Date(passkey.registeredAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </time>
                    </p>
                    {passkey.rpid && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 break-all mt-1">
                        {passkey.rpid}
                      </p>
                    )}
                  </div>
                  {confirmId !== passkey.id && (
                    <button
                      type="button"
                      disabled={busy !== null}
                      aria-label={`Remove ${passkeyName(passkey)}`}
                      className="shrink-0 p-2 text-sm font-semibold text-red-600 dark:text-red-400 cursor-pointer disabled:opacity-50"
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
                  <div className="mt-3">
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Remove this passkey? It will no longer sign you in. You can still use your
                      password or an email code.
                    </p>
                    <div className="flex gap-2 mt-3">
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => setConfirmId(null)}
                        className="flex-1 rounded-lg border border-slate-300 dark:border-slate-600 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={busy !== null}
                        onClick={() => void remove(passkey)}
                        className="flex-1 rounded-lg bg-red-700 py-2 text-sm font-semibold text-white cursor-pointer disabled:opacity-50"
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
        <p className="text-red-600 dark:text-red-400 text-sm mb-3" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="text-sm text-emerald-700 dark:text-emerald-300 mb-3" role="status">
          {notice}
        </p>
      )}
      {supported && (
        <button
          className="w-full py-3 border-2 border-nf-blue dark:border-nf-blue-d text-nf-blue dark:text-nf-blue-d enabled:hover:bg-nf-blue-light enabled:dark:hover:bg-slate-700 font-semibold rounded-xl cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
