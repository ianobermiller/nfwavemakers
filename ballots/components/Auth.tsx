import { useEffect, useRef, useState } from 'react';
import {
  createPasswordlessAccount,
  requestPasswordReset,
  requestSignInCode,
  signInWithCode,
  signInWithPassword,
} from '../data/auth.ts';
import {
  isPasskeyCanceled,
  passkeyAutofillAvailable,
  passkeysUsable,
  signInWithPasskey,
  signInWithPasskeyAutofill,
} from '../data/passkeys.ts';
import { errorMessage } from '../data/pocketbase.ts';
import { schedulePasskeyOffer } from '../lib/passkeyOffer.ts';
import { Button } from './ui/Button.tsx';
import { CenteredPanel } from './ui/Panel.tsx';
import { FieldError, StatusNote } from './ui/FieldError.tsx';
import { Input } from './ui/Input.tsx';
import { Muted } from './ui/Muted.tsx';
import { clubPageTitle } from '@/site/PageLayout.tsx';
import { readPendingOtp } from '../lib/pendingOtp.ts';
import { clearPendingOtp, savePendingOtp } from '../lib/pendingOtpStorage.ts';

type Panel =
  | { kind: 'code' }
  | { kind: 'password' }
  | { kind: 'verify'; otpId: string; email: string };

const MIN_PASSWORD_LENGTH = 8;

interface Props {
  purpose?: 'ballots' | 'lessons';
}

export function Auth({ purpose = 'ballots' }: Props): React.JSX.Element {
  useEffect(() => {
    document.title =
      purpose === 'lessons' ? clubPageTitle('Sign in for lessons') : clubPageTitle('Sign in');
  }, [purpose]);

  const [panel, setPanel] = useState<Panel>(() => {
    const pending = readPendingOtp();
    return pending ? { kind: 'verify', ...pending } : { kind: 'code' };
  });
  const [email, setEmail] = useState(panel.kind === 'verify' ? panel.email : '');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [supportsPasskeys, setSupportsPasskeys] = useState(false);
  const [offerPasskeyAutofill, setOfferPasskeyAutofill] = useState(false);
  const autofillRef = useRef<AbortController>();
  const autofillSettled = useRef<Promise<void>>();

  useEffect(() => {
    void (async () => {
      const usable = await passkeysUsable();
      const autofill = usable ? await passkeyAutofillAvailable() : false;
      setSupportsPasskeys(usable);
      setOfferPasskeyAutofill(autofill);
    })();
  }, []);

  function showCodePanel(): void {
    clearPendingOtp();
    setPanel({ kind: 'code' });
    setError('');
    setNotice('');
    setPassword('');
    setCode('');
  }

  function showPasswordPanel(): void {
    clearPendingOtp();
    setPanel({ kind: 'password' });
    setError('');
    setNotice('');
    setPassword('');
    setCode('');
  }

  async function sendCode(): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;
    setLoading(true);
    setError('');
    setNotice('');
    try {
      await createPasswordlessAccount(normalizedEmail);
      const pending = { email: normalizedEmail, otpId: await requestSignInCode(normalizedEmail) };
      savePendingOtp(pending);
      setPanel({ kind: 'verify', ...pending });
      setCode('');
    } catch (cause: unknown) {
      setError(errorMessage(cause, 'Could not send a sign-in code'));
    } finally {
      setLoading(false);
    }
  }

  async function submitPassword(): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || password.length < MIN_PASSWORD_LENGTH) return;
    setLoading(true);
    setError('');
    setNotice('');
    try {
      await signInWithPassword(normalizedEmail, password);
      schedulePasskeyOffer();
    } catch (cause: unknown) {
      setError(errorMessage(cause, 'Could not sign in'));
    } finally {
      setLoading(false);
    }
  }

  async function verifyCode(): Promise<void> {
    if (panel.kind !== 'verify' || !code.trim()) return;
    setLoading(true);
    setError('');
    try {
      await signInWithCode(panel.otpId, code.trim());
      schedulePasskeyOffer();
    } catch (cause: unknown) {
      setError(errorMessage(cause, 'Verification failed'));
      setCode('');
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(): Promise<void> {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) return;
    setLoading(true);
    setError('');
    try {
      await requestPasswordReset(normalizedEmail);
      setNotice('Check your email for a password reset link.');
    } catch (cause: unknown) {
      setError(errorMessage(cause, 'Could not request a password reset'));
    } finally {
      setLoading(false);
    }
  }

  async function handlePasskeySignIn(): Promise<void> {
    // Only one WebAuthn request can be pending. Drop the autofill offer and let
    // the browser release it, or this request is rejected as already pending.
    autofillRef.current?.abort();
    setLoading(true);
    setError('');
    setNotice('');
    try {
      await autofillSettled.current;
      await signInWithPasskey(email);
    } catch (cause: unknown) {
      if (isPasskeyCanceled(cause)) {
        setNotice('Passkey sign-in canceled.');
      } else {
        setError(errorMessage(cause, 'Passkey sign-in failed'));
      }
    } finally {
      setLoading(false);
    }
  }

  // Offer saved passkeys in the email field's autofill dropdown. Only when
  // conditional mediation works — otherwise the `webauthn` token can stall
  // password managers on Android without Google Play Services.
  useEffect(() => {
    if (panel.kind === 'verify' || !offerPasskeyAutofill) return undefined;

    const controller = new AbortController();
    autofillRef.current = controller;
    autofillSettled.current = (async () => {
      if (controller.signal.aborted) return;
      try {
        await signInWithPasskeyAutofill(controller.signal);
      } catch {
        // Autofill is best effort; the link still works.
      }
    })();

    return () => controller.abort();
  }, [panel, offerPasskeyAutofill]);

  const subtitle =
    purpose === 'lessons'
      ? 'Enter your email to read lesson notes.'
      : 'Enter your email to judge rounds and review feedback.';

  return (
    <CenteredPanel>
      <div className="text-center">
        <h1 className="mb-1 text-xl font-bold text-nf-blue dark:text-nf-blue-d">
          Sign in or create account
        </h1>
        <Muted>{subtitle}</Muted>
      </div>

      {panel.kind === 'verify' ? (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void verifyCode();
          }}
        >
          <Muted>
            We sent a code to{' '}
            <strong className="text-slate-700 dark:text-slate-200">{panel.email}</strong>.
          </Muted>
          <div>
            <label htmlFor="code">Verification code</label>
            <Input
              aria-describedby={error ? 'code-error' : undefined}
              aria-invalid={!!error}
              autoFocus
              id="code"
              inputMode="numeric"
              onChange={(event) => setCode(event.target.value)}
              placeholder="123456"
              required
              type="text"
              value={code}
            />
          </div>
          {error && (
            <FieldError className="-mt-2" id="code-error">
              {error}
            </FieldError>
          )}
          <Button fullWidth disabled={loading || !code.trim()} type="submit">
            {loading ? 'Verifying…' : 'Verify'}
          </Button>
          <Button variant="link" className="text-center" onClick={showCodePanel}>
            Use a different email
          </Button>
        </form>
      ) : panel.kind === 'password' ? (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submitPassword();
          }}
        >
          <div>
            <label htmlFor="email">Email address</label>
            <Input
              aria-describedby={error ? 'auth-error' : undefined}
              aria-invalid={!!error}
              autoComplete={offerPasskeyAutofill ? 'username webauthn' : 'email'}
              autoFocus
              id="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <Input
              autoComplete="current-password"
              id="password"
              minLength={MIN_PASSWORD_LENGTH}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </div>
          {error && (
            <FieldError className="-mt-2" id="auth-error">
              {error}
            </FieldError>
          )}
          {notice && <StatusNote>{notice}</StatusNote>}
          <Button
            fullWidth
            disabled={loading || !email.trim() || password.length < MIN_PASSWORD_LENGTH}
            type="submit"
          >
            {loading ? 'Please wait…' : 'Sign In'}
          </Button>
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-2 text-sm">
            <Button variant="link" onClick={() => void resetPassword()}>
              Forgot password?
            </Button>
            <Button variant="link" onClick={showCodePanel}>
              Email me a code
            </Button>
            {supportsPasskeys && (
              <Button variant="link" disabled={loading} onClick={() => void handlePasskeySignIn()}>
                Sign in with a passkey
              </Button>
            )}
          </div>
        </form>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void sendCode();
          }}
        >
          <div>
            <label htmlFor="email">Email address</label>
            <Input
              aria-describedby={error ? 'auth-error' : undefined}
              aria-invalid={!!error}
              autoComplete={offerPasskeyAutofill ? 'username webauthn' : 'email'}
              autoFocus
              id="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
          </div>
          {error && (
            <FieldError className="-mt-2" id="auth-error">
              {error}
            </FieldError>
          )}
          {notice && <StatusNote>{notice}</StatusNote>}
          <Button fullWidth disabled={loading || !email.trim()} type="submit">
            {loading ? 'Please wait…' : 'Email me a code'}
          </Button>
          <div className="flex flex-wrap justify-center gap-x-3 gap-y-2 text-sm">
            <Button variant="link" onClick={showPasswordPanel}>
              Use a password
            </Button>
            {supportsPasskeys && (
              <Button variant="link" disabled={loading} onClick={() => void handlePasskeySignIn()}>
                Sign in with a passkey
              </Button>
            )}
          </div>
        </form>
      )}
    </CenteredPanel>
  );
}
