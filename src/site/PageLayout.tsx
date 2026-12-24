import * as stylex from '@stylexjs/stylex';
import { useEffect, type ReactNode } from 'react';
import { SiteLayout } from './SiteLayout.tsx';
import { AdminNavigation, type AdminSection } from '../../ballots/components/AdminNavigation.tsx';

export function clubPageTitle(page: string): string {
  return `${page} — North Florida Wavemakers`;
}

export function PageLayout({
  children,
  title = 'Ballots',
  adminSection,
}: {
  children: ReactNode;
  title?: string;
  adminSection?: AdminSection;
}): React.JSX.Element {
  useEffect(() => {
    document.title = clubPageTitle(title);
  }, [title]);
  return (
    <SiteLayout current="ballots">
      <div {...stylex.props(styles.container)}>
        <AdminNavigation current={adminSection} />
        {children}
      </div>
    </SiteLayout>
  );
}

const styles = stylex.create({
  container: {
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
      default: 'calc(var(--spacing) * 12)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 6)',
    },
  },
});
