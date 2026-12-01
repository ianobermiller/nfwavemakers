import { SpeechBallots } from './dashboard/SpeechBallots.tsx';
import type { Role } from '../types.ts';
import { preloadDashboard } from '../hooks/data.ts';
import { Heading } from './ui/Heading.tsx';
import { PageLayout } from '@/site/PageLayout.tsx';
import { ParentDashboard } from './dashboard/ParentDashboard.tsx';
import { StudentDashboard } from './dashboard/StudentDashboard.tsx';
import { UpcomingDebates } from './dashboard/UpcomingDebates.tsx';

interface Props {
  userId: string;
  role: Role;
}

export function Dashboard({ userId, role }: Props): React.JSX.Element {
  preloadDashboard(role);
  return (
    <PageLayout title="Ballots" adminSection="dashboard">
      <div className="flex flex-col gap-6">
        {role === 'admin' && <Heading variant="page">My judging</Heading>}
        <SpeechBallots role={role} judgeId={role === 'admin' ? userId : undefined} />
        {role === 'student' && <UpcomingDebates role={role} />}
        {(role === 'parent' || role === 'admin') && <ParentDashboard />}
        {role === 'student' && <StudentDashboard userId={userId} />}
      </div>
    </PageLayout>
  );
}
