import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';
import {
  noClubNoticeWhen,
  readNoClubNoticeDismissed,
  writeNoClubNoticeDismissed,
} from './noClubNotice.ts';

export function NoClubNotice(): React.JSX.Element | null {
  const when = noClubNoticeWhen();
  const [dismissed, setDismissed] = useState(() => readNoClubNoticeDismissed(localStorage));
  if (when === null || dismissed) return null;
  function close(): void {
    try {
      writeNoClubNoticeDismissed(localStorage);
    } catch {
      // Private browsing can reject storage writes. Still hide the note.
    }
    setDismissed(true);
  }
  return (
    <aside aria-label="Club announcement" {...stylex.props(styles.announcement)}>
      <div
        aria-hidden="true"
        {...stylex.props(styles.sparklePattern)}
        style={{
          backgroundImage: 'radial-gradient(circle, #fef3c7 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div
        aria-hidden="true"
        {...stylex.props(styles.ribbon)}
        style={{
          backgroundImage: 'repeating-linear-gradient(135deg, #b91c1c 0 10px, #fff7ed 10px 20px)',
        }}
      />
      {[styles.leftDecoration, styles.rightDecoration].map((position, index) => (
        <svg
          key={index}
          aria-hidden="true"
          viewBox="0 0 100 80"
          fill="none"
          {...stylex.props(styles.decoration, position)}
        >
          <path
            d="M55 54C33 55 13 36 9 13L24 18L31 8L39 25L51 24C47 36 52 45 55 54Z"
            fill="#15803d"
          />
          <path
            d="M53 54C52 34 65 13 88 8L84 24L96 31L80 39L81 51C68 46 60 51 53 54Z"
            fill="#22c55e"
          />
          <path d="M21 24L54 56L82 22" stroke="#86efac" strokeWidth="1.5" />
          <circle cx="47" cy="55" r="9" fill="#dc2626" />
          <circle cx="63" cy="54" r="9" fill="#ef4444" />
          <circle cx="56" cy="67" r="9" fill="#b91c1c" />
          <circle cx="45" cy="52" r="2" fill="#fecaca" />
          <circle cx="61" cy="51" r="2" fill="#fecaca" />
        </svg>
      ))}
      <div {...stylex.props(styles.content)}>
        <p {...stylex.props(styles.greeting)}>
          <span aria-hidden="true" {...stylex.props(styles.star)}>
            ✦
          </span>
          Merry Christmas!
          <span aria-hidden="true" {...stylex.props(styles.star)}>
            ✦
          </span>
        </p>
        <p {...stylex.props(styles.message)}>
          Our next club meeting is{' '}
          <span {...stylex.props(styles.nextMeeting)}>Tuesday, January 12, 2027.</span>
        </p>
      </div>
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={close}
        {...stylex.props(styles.dismissButton)}
      >
        <span aria-hidden="true">×</span>
      </button>
    </aside>
  );
}

const styles = stylex.create({
  announcement: {
    position: 'relative',
    isolation: 'isolate',
    overflow: 'hidden',
    backgroundColor: 'var(--color-emerald-950)',
    color: 'var(--color-amber-50)',
  },
  sparklePattern: {
    pointerEvents: 'none',
    position: 'absolute',
    inset: 'calc(var(--spacing) * 0)',
    zIndex: -10,
    opacity: '20%',
  },
  ribbon: {
    position: 'absolute',
    left: 'calc(var(--spacing) * 0)',
    right: 'calc(var(--spacing) * 0)',
    top: 'calc(var(--spacing) * 0)',
    height: 'calc(var(--spacing) * 1.5)',
  },
  leftDecoration: {
    left: {
      default: 'calc(var(--spacing) * 6)',
      '@media (width >= 64rem)': 'calc(var(--spacing) * 20)',
    },
  },
  rightDecoration: {
    right: {
      default: 'calc(var(--spacing) * 16)',
      '@media (width >= 64rem)': 'calc(var(--spacing) * 24)',
    },
    '--style-scale-x': 'calc(100% * -1)',
    scale: 'var(--style-scale-x) var(--style-scale-y)',
  },
  decoration: {
    pointerEvents: 'none',
    position: 'absolute',
    top: 'calc(1 / 2 * 100%)',
    display: {
      default: 'none',
      '@media (width >= 40rem)': 'block',
    },
    height: 'calc(var(--spacing) * 20)',
    width: 'calc(var(--spacing) * 24)',
    '--style-translate-y': 'calc(calc(1 / 2 * 100%) * -1)',
    translate: 'var(--style-translate-x) var(--style-translate-y)',
  },
  content: {
    position: 'relative',
    paddingLeft: {
      default: 'calc(var(--spacing) * 14)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 36)',
      '@media (width >= 64rem)': 'calc(var(--spacing) * 52)',
    },
    paddingRight: {
      default: 'calc(var(--spacing) * 14)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 36)',
      '@media (width >= 64rem)': 'calc(var(--spacing) * 52)',
    },
    paddingTop: 'calc(var(--spacing) * 6)',
    paddingBottom: 'calc(var(--spacing) * 6)',
    textAlign: 'center',
  },
  greeting: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'calc(var(--spacing) * 2)',
    fontFamily: 'var(--font-serif)',
    fontSize: {
      default: 'var(--text-3xl)',
      '@media (width >= 40rem)': 'var(--text-4xl)',
    },
    lineHeight: {
      default: 'var(--style-leading, var(--text-3xl--line-height))',
      '@media (width >= 40rem)': 'var(--style-leading, var(--text-4xl--line-height))',
    },
    fontWeight: 'var(--font-weight-bold)',
    letterSpacing: 'var(--tracking-tight)',
    color: 'var(--color-amber-100)',
  },
  star: {
    flexShrink: 0,
    fontSize: 'var(--text-lg)',
    lineHeight: 'var(--style-leading, var(--text-lg--line-height))',
    color: 'var(--color-amber-300)',
  },
  message: {
    marginLeft: 'auto',
    marginRight: 'auto',
    marginTop: 'calc(var(--spacing) * 2)',
    maxWidth: 'var(--container-2xl)',
    fontSize: {
      default: 'var(--text-sm)',
      '@media (width >= 40rem)': 'var(--text-base)',
    },
    lineHeight: {
      default: 'var(--leading-relaxed)',
      '@media (width >= 40rem)': 'var(--style-leading, var(--text-base--line-height))',
    },
    '--style-leading': 'var(--leading-relaxed)',
    color: 'var(--color-emerald-50)',
  },
  nextMeeting: {
    whiteSpace: 'nowrap',
  },
  dismissButton: {
    position: 'absolute',
    top: 'calc(var(--spacing) * 3)',
    right: 'calc(var(--spacing) * 2)',
    display: 'flex',
    height: 'calc(var(--spacing) * 11)',
    width: 'calc(var(--spacing) * 11)',
    cursor: 'pointer',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 'var(--radius-md)',
    borderStyle: 'solid',
    borderWidth: '0px',
    backgroundColor: {
      default: 'transparent',
      '@media (hover: hover)': {
        default: null,
        ':hover': 'color-mix(in oklab, var(--color-white) 10%, transparent)',
      },
    },
    fontSize: 'var(--text-2xl)',
    lineHeight: '1',
    '--style-leading': '1',
    color: 'var(--color-amber-100)',
    outlineStyle: {
      default: null,
      ':focus-visible': 'solid',
    },
    outlineWidth: {
      default: null,
      ':focus-visible': '2px',
    },
    outlineOffset: {
      default: null,
      ':focus-visible': '2px',
    },
    outlineColor: {
      default: null,
      ':focus-visible': 'var(--color-amber-200)',
    },
  },
});
