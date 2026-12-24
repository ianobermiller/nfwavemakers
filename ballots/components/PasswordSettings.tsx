import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import { useState } from 'react';
import { changePassword, requestPasswordReset } from '../data/auth.ts';
import { errorMessage } from '../data/pocketbase.ts';
import { useAppUser } from '../hooks/auth.tsx';
import { Input } from './ui/Input.tsx';

const MIN_PASSWORD_LENGTH = 8;
export function PasswordSettings(): React.JSX.Element {
  const me = useAppUser();
  const hasPassword = me?.passwordSet === true;
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newPasswordConfirm, setNewPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const canSave =
    currentPassword.length > 0 &&
    newPassword.length >= MIN_PASSWORD_LENGTH &&
    newPasswordConfirm.length >= MIN_PASSWORD_LENGTH;
  async function savePassword(): Promise<void> {
    if (!canSave) return;
    if (newPassword !== newPasswordConfirm) {
      setError('New passwords do not match');
      return;
    }
    setLoading(true);
    setError('');
    setNotice('');
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setNewPasswordConfirm('');
      setNotice('Password updated.');
    } catch (cause: unknown) {
      setError(errorMessage(cause, 'Could not update your password'));
    } finally {
      setLoading(false);
    }
  }
  async function emailResetLink(): Promise<void> {
    const email = me?.email?.trim().toLowerCase();
    if (!email) {
      setError('Your profile has no email address on file.');
      return;
    }
    setResetLoading(true);
    setError('');
    setNotice('');
    try {
      await requestPasswordReset(email);
      setNotice('Check your email for a link to set a password.');
    } catch (cause: unknown) {
      setError(errorMessage(cause, 'Could not send a password reset email'));
    } finally {
      setResetLoading(false);
    }
  }
  if (!hasPassword) {
    return (
      <section {...stylex.props(styles.section)}>
        <h2 {...stylex.props(styles.heading)}>Password</h2>
        <p {...stylex.props(styles.resetDescription)}>
          You signed in with a code and do not have a password yet. Email yourself a link to choose
          one.
        </p>

        {error && (
          <p {...stylex.props(styles.resetError)} role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p {...stylex.props(styles.resetNotice)} role="status">
            {notice}
          </p>
        )}

        <button
          {...stylex.props(styles.resetButton)}
          disabled={resetLoading || !me?.email}
          onClick={() => void emailResetLink()}
          type="button"
        >
          {resetLoading ? 'Sending…' : 'Email me a link to set a password'}
        </button>
      </section>
    );
  }
  return (
    <section {...stylex.props(styles.section)}>
      <h2 {...stylex.props(styles.heading)}>Password</h2>
      <p {...stylex.props(styles.resetDescription)}>Change the password you use to sign in.</p>

      <form
        {...stylex.props(styles.form)}
        onSubmit={(event) => {
          event.preventDefault();
          void savePassword();
        }}
      >
        <div>
          <label htmlFor="current-password">Current password</label>
          <Input
            autoComplete="current-password"
            id="current-password"
            onChange={(event) => setCurrentPassword(event.target.value)}
            type="password"
            value={currentPassword}
          />
        </div>
        <div>
          <label htmlFor="new-password">New password</label>
          <Input
            autoComplete="new-password"
            id="new-password"
            minLength={MIN_PASSWORD_LENGTH}
            onChange={(event) => setNewPassword(event.target.value)}
            type="password"
            value={newPassword}
          />
          <p {...stylex.props(styles.passwordHint)}>At least {MIN_PASSWORD_LENGTH} characters</p>
        </div>
        <div>
          <label htmlFor="new-password-confirm">Confirm new password</label>
          <Input
            autoComplete="new-password"
            id="new-password-confirm"
            minLength={MIN_PASSWORD_LENGTH}
            onChange={(event) => setNewPasswordConfirm(event.target.value)}
            type="password"
            value={newPasswordConfirm}
          />
        </div>

        {error && (
          <p {...stylex.props(styles.saveError)} role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p {...stylex.props(styles.saveNotice)} role="status">
            {notice}
          </p>
        )}

        <button {...stylex.props(styles.resetButton)} disabled={loading || !canSave} type="submit">
          {loading ? 'Saving…' : 'Update password'}
        </button>
      </form>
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
  resetDescription: {
    marginTop: 'calc(var(--spacing) * 1)',
    marginBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textMuted,
  },
  resetError: {
    marginBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: 'var(--color-red-600)',
  },
  resetNotice: {
    marginBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.success,
  },
  resetButton: {
    width: '100%',
    cursor: {
      default: 'pointer',
      ':disabled': 'not-allowed',
    },
    borderRadius: 'var(--radius-xl)',
    backgroundColor: {
      default: colors.brand,
      '@media (hover: hover)': {
        default: null,
        ':enabled:hover': 'var(--color-nf-blue-mid)',
      },
    },
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--color-white)',
    transitionProperty:
      'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --style-gradient-from, --style-gradient-via, --style-gradient-to',
    transitionTimingFunction: 'var(--style-ease, var(--default-transition-timing-function))',
    transitionDuration: 'var(--style-duration, var(--default-transition-duration))',
    opacity: {
      default: null,
      ':disabled': '50%',
    },
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 3)',
  },
  passwordHint: {
    marginTop: 'calc(var(--spacing) * 1)',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    color: colors.textPlaceholder,
  },
  saveError: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: 'var(--color-red-600)',
  },
  saveNotice: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.success,
  },
});
