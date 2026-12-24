import * as stylex from '@stylexjs/stylex';
import { colors } from './colors.stylex.ts';
import { Component, Suspense, useEffect, useState, type ReactNode } from 'react';
import { clearLiveErrors } from '../ballots/lib/liveQuery.ts';
import { RouteSkeleton } from './RouteSkeleton.tsx';
import { SiteLayout } from './site/SiteLayout.tsx';
import { RouteModuleError } from './lazyRoute.ts';

type NavPage = 'home' | 'about' | 'schedule' | 'lessons' | 'ballots' | 'join';

/** Wait this long before showing the bar so a cached switch never flashes. */
const PENDING_BAR_DELAY_MS = 800;
function navCurrent(path: string): NavPage {
  const segment = path.split('/')[0] ?? '';
  if (segment === 'about') return 'about';
  if (segment === 'schedule') return 'schedule';
  if (segment === 'lessons' || segment === 'admin-lessons') return 'lessons';
  if (segment === 'join') return 'join';
  if (segment === '') return 'home';
  return 'ballots';
}

function NavigationPending({ pending }: { pending: boolean }): React.JSX.Element {
  const [visible, setVisible] = useState(false);

  // Drop the bar as soon as the transition ends. Show it only after a timer.
  if (!pending && visible) setVisible(false);
  useEffect(() => {
    if (!pending) return undefined;
    const id = window.setTimeout(() => setVisible(true), PENDING_BAR_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [pending]);
  return (
    <>
      <div
        aria-hidden={visible ? undefined : true}
        aria-valuetext={visible ? 'Loading page' : undefined}
        {...stylex.props(styles.progressBar, visible ? styles.visible : styles.hidden)}
        role="progressbar"
      />
      <div aria-live="polite" {...stylex.props(styles.liveRegion)}>
        {visible ? 'Loading page' : ''}
      </div>
    </>
  );
}

function RouteFallback({ path }: { path: string }): React.JSX.Element {
  return (
    <SiteLayout current={navCurrent(path)}>
      <RouteSkeleton path={path} />
    </SiteLayout>
  );
}

interface BoundaryProps {
  children: ReactNode;
}

interface BoundaryState {
  error: unknown;
}

class RouteErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  override state: BoundaryState = {
    error: undefined,
  };
  static getDerivedStateFromError(error: unknown): BoundaryState {
    return {
      error,
    };
  }
  override componentDidCatch(error: unknown): void {
    console.error('Page failed to load', error);
  }
  private retry = (): void => {
    if (this.state.error instanceof RouteModuleError) {
      window.location.reload();
      return;
    }
    clearLiveErrors();
    this.setState({
      error: undefined,
    });
  };
  override render(): ReactNode {
    if (this.state.error === undefined) return this.props.children;
    return (
      <SiteLayout current="ballots">
        <div {...stylex.props(styles.errorPanel)}>
          <p {...stylex.props(styles.errorMessage)}>Couldn’t load this page.</p>
          <button {...stylex.props(styles.retryButton)} onClick={this.retry} type="button">
            Try again
          </button>
        </div>
      </SiteLayout>
    );
  }
}

export function RouteReady({
  path,
  pending,
  children,
}: {
  path: string;
  pending: boolean;
  children: ReactNode;
}): React.JSX.Element {
  return (
    <>
      <NavigationPending pending={pending} />
      <Suspense fallback={<RouteFallback path={path} />}>
        <RouteErrorBoundary key={path}>{children}</RouteErrorBoundary>
      </Suspense>
    </>
  );
}

const styles = stylex.create({
  visible: {
    animation: 'var(--animate-pulse)',
    opacity: '100%',
  },
  hidden: {
    opacity: '0%',
  },
  progressBar: {
    pointerEvents: 'none',
    position: 'fixed',
    left: 'calc(var(--spacing) * 0)',
    right: 'calc(var(--spacing) * 0)',
    top: 'calc(var(--spacing) * 0)',
    zIndex: 60,
    height: 'calc(var(--spacing) * 1)',
    backgroundColor: 'var(--color-white)',
    transitionProperty: 'opacity',
    transitionTimingFunction: 'var(--style-ease, var(--default-transition-timing-function))',
    transitionDuration: 'var(--style-duration, var(--default-transition-duration))',
  },
  liveRegion: {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: '0',
    margin: '-1px',
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    borderWidth: '0',
  },
  errorPanel: {
    marginLeft: 'auto',
    marginRight: 'auto',
    width: '100%',
    maxWidth: 'var(--container-4xl)',
    flex: '1',
    paddingLeft: {
      default: 'calc(var(--spacing) * 3)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 4)',
    },
    paddingRight: {
      default: 'calc(var(--spacing) * 3)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 4)',
    },
    paddingTop: {
      default: 'calc(var(--spacing) * 5)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 6)',
    },
    paddingBottom: {
      default: 'calc(var(--spacing) * 5)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 6)',
    },
  },
  errorMessage: {
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textLabel,
  },
  retryButton: {
    marginTop: 'calc(var(--spacing) * 3)',
    cursor: 'pointer',
    borderRadius: 'var(--radius-lg)',
    borderStyle: 'none',
    backgroundColor: colors.brand,
    paddingLeft: 'calc(var(--spacing) * 3)',
    paddingRight: 'calc(var(--spacing) * 3)',
    paddingTop: 'calc(var(--spacing) * 2)',
    paddingBottom: 'calc(var(--spacing) * 2)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--color-white)',
  },
});
