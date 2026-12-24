import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import { useAppUser } from '../hooks/auth.tsx';
import { navigate } from '@/hooks/useHashRoute.ts';

interface Props {
  /** Parent path used when this screen was opened directly (no in-app history). */
  to: string;
  label: string;
}

/** Returns to the previous in-app screen, or `to` when the URL was opened directly. */
export function BackLink({ to, label }: Props): React.JSX.Element | null {
  const user = useAppUser();
  if (user?.role === 'admin') return null;
  return (
    <button
      type="button"
      {...stylex.props(styles.backButton)}
      onClick={() => {
        const state = history.state;
        if (state && typeof state === 'object' && 'appNav' in state && state.appNav === true) {
          history.back();
          return;
        }
        navigate(to);
      }}
    >
      ← {label}
    </button>
  );
}

const styles = stylex.create({
  backButton: {
    marginBottom: 'calc(var(--spacing) * 3)',
    cursor: 'pointer',
    borderStyle: 'none',
    backgroundColor: 'transparent',
    padding: 'calc(var(--spacing) * 0)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-medium)',
    color: colors.brand,
    textDecorationLine: {
      default: null,
      '@media (hover: hover)': {
        default: null,
        ':hover': 'underline',
      },
    },
  },
});
