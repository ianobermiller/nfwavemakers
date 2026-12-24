import { ClubIntroduction } from './ClubIntroduction.tsx';
import { ProgramsSection } from './ProgramsSection.tsx';
import { AchievementsSection } from './AchievementsSection.tsx';
import { FaqSection } from './FaqSection.tsx';

export function AboutContent(): React.JSX.Element {
  return (
    <>
      <ClubIntroduction />
      <ProgramsSection />
      <AchievementsSection />
      <FaqSection />
    </>
  );
}
