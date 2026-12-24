import * as stylex from '@stylexjs/stylex';
import { SpeechBallots } from './dashboard/SpeechBallots.tsx';
import type { Role } from '../types.ts';
import { preloadDashboard } from '../hooks/data.ts';
import { PageLayout } from '@/site/PageLayout.tsx';
import { ParentDashboard } from './dashboard/ParentDashboard.tsx';
import { StudentDashboard } from './dashboard/StudentDashboard.tsx';
import { UpcomingDebates } from './dashboard/UpcomingDebates.tsx';

interface Props {
  userId: string;
  role: Role;
  section?: 'speech' | 'debates';
}

export function Dashboard({ userId, role, section = 'debates' }: Props): React.JSX.Element {
  if (section === 'speech') {
    return (
      <PageLayout title="Speech" adminSection="speech">
        <SpeechBallots role={role} judgeId={role === 'admin' ? userId : undefined} />
      </PageLayout>
    );
  }
  preloadDashboard(role);
  return (
    <PageLayout title="Debates" adminSection="dashboard">
      <div {...stylex.props(styles.sections)}>
        {role === 'student' && <UpcomingDebates role={role} />}
        {(role === 'parent' || role === 'admin') && <ParentDashboard />}
        {role === 'student' && <StudentDashboard userId={userId} />}
      </div>
    </PageLayout>
  );
}

const styles = stylex.create({
  sections: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 6)',
  },
});
