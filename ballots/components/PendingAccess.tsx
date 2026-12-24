import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import { useEffect, useState } from 'react';
import { refreshSession, resendVerificationEmail, signOut } from '../data/auth.ts';
import type { User } from '../data/model.ts';
import { errorMessage } from '../data/pocketbase.ts';
import { clubPageTitle } from '@/site/PageLayout.tsx';

interface Props {
  user: User;
}

export function PendingAccess({ user }: Props): React.JSX.Element {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const email = user.email ?? '';
  useEffect(() => {
    document.title = clubPageTitle('Almost there');
  }, []);
  useEffect(() => {
    if (user.emailVerified) return undefined;
    async function refreshVerified(): Promise<void> {
      const result = await refreshSession();
      if (result === 'refreshed') {
        window.dispatchEvent(new Event('ballots-profile-changed'));
      }
    }
    function onVisible(): void {
      if (document.visibilityState === 'visible') void refreshVerified();
    }
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    const interval = window.setInterval(() => void refreshVerified(), 15_000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
      window.clearInterval(interval);
    };
  }, [user.emailVerified]);
  async function resend(): Promise<void> {
    if (!email) {
      setError('No email on this account to verify.');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await resendVerificationEmail(email);
      setNotice('Verification email sent. Check your inbox.');
    } catch (cause: unknown) {
      setError(errorMessage(cause, 'Could not send a verification email'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div {...stylex.props(styles.container)}>
      <div {...stylex.props(styles.card)}>
        <div {...stylex.props(styles.content)}>
          <h1 {...stylex.props(styles.title)}>Almost there</h1>
          <p {...stylex.props(styles.description)}>
            Thanks for joining. Once your email is verified and a club admin approves your account,
            lessons and ballots will open up.
          </p>
        </div>

        <ul {...stylex.props(styles.checklist)}>
          <StatusRow
            done={user.emailVerified}
            title="Verify your email"
            detail={
              user.emailVerified
                ? 'Your email is verified.'
                : email
                  ? `We sent a link to ${email}. Open it, then refresh this page.`
                  : 'Add an email to this account, then verify it.'
            }
          />
          <StatusRow
            done={user.approved}
            title="Club Approval"
            detail={
              user.approved
                ? 'A club admin has approved your account.'
                : 'A club admin still needs to approve your account. You will get access once they do.'
            }
          />
        </ul>

        {error && (
          <p {...stylex.props(styles.errorMessage)} role="alert">
            {error}
          </p>
        )}
        {notice && <p {...stylex.props(styles.notice)}>{notice}</p>}

        <div {...stylex.props(styles.actions)}>
          {!user.emailVerified && (
            <button
              {...stylex.props(styles.resendButton)}
              disabled={busy || !email}
              onClick={() => void resend()}
              type="button"
            >
              {busy ? 'Sending…' : 'Resend verification email'}
            </button>
          )}
          <button {...stylex.props(styles.signOutButton)} onClick={signOut} type="button">
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusRow({
  done,
  title,
  detail,
}: {
  done: boolean;
  title: string;
  detail: string;
}): React.JSX.Element {
  return (
    <li {...stylex.props(styles.checklistItem, done ? styles.completedStep : styles.pendingStep)}>
      <p {...stylex.props(styles.stepTitle)}>
        {done ? '✓ ' : ''}
        {title}
      </p>
      <p {...stylex.props(styles.stepDescription)}>{detail}</p>
    </li>
  );
}

const styles = stylex.create({
  container: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingLeft: 'calc(var(--spacing) * 4)',
    paddingRight: 'calc(var(--spacing) * 4)',
    paddingTop: 'calc(var(--spacing) * 16)',
    paddingBottom: 'calc(var(--spacing) * 16)',
  },
  card: {
    display: 'flex',
    width: '100%',
    maxWidth: 'var(--container-sm)',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 4)',
    borderRadius: 'var(--radius-2xl)',
    backgroundColor: colors.surface,
    padding: 'calc(var(--spacing) * 8)',
    '--style-shadow':
      '0 20px 25px -5px var(--style-shadow-color, rgb(0 0 0 / 0.1)), 0 8px 10px -6px var(--style-shadow-color, rgb(0 0 0 / 0.1))',
    boxShadow:
      'var(--style-inset-shadow), var(--style-inset-ring-shadow), var(--style-ring-offset-shadow), var(--style-ring-shadow), var(--style-shadow)',
  },
  content: {
    textAlign: 'center',
  },
  title: {
    marginBottom: 'calc(var(--spacing) * 1)',
    fontSize: 'var(--text-xl)',
    lineHeight: 'var(--style-leading, var(--text-xl--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.brand,
  },
  description: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textMuted,
  },
  checklist: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 3)',
  },
  errorMessage: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: 'var(--color-red-600)',
  },
  notice: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.affirmative,
  },
  actions: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 2)',
  },
  resendButton: {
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
  signOutButton: {
    width: '100%',
    cursor: 'pointer',
    borderRadius: 'var(--radius-xl)',
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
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
  completedStep: {
    borderColor: colors.affirmativeBorder,
    backgroundColor: colors.affirmativeTint,
  },
  pendingStep: {
    borderColor: colors.borderHover,
  },
  checklistItem: {
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '2px',
    paddingLeft: 'calc(var(--spacing) * 4)',
    paddingRight: 'calc(var(--spacing) * 4)',
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
  },
  stepTitle: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: colors.text,
  },
  stepDescription: {
    marginTop: 'calc(var(--spacing) * 0.5)',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    color: colors.textMuted,
  },
});
