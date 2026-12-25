import { AboutHeading, AboutParagraph } from './AboutTypography.tsx';
import { ProgramCard } from './ProgramCard.tsx';

export function ProgramsSection(): React.JSX.Element {
  return (
    <section className="group/about bg-slate-100 px-5 py-16 dark:bg-slate-900" id="programs">
      <div className="mx-auto max-w-5xl">
        <AboutHeading>Programs</AboutHeading>
        <AboutParagraph>
          Students may enroll in speech, debate, or both. Fair warning: most who start with one end
          up wanting both before the year is out.
        </AboutParagraph>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ProgramCard
            image="/images/photo-10.webp"
            imageDescription="A Wavemakers student delivering a speech at an NCFCA tournament"
            title="Competitive Speech"
          >
            Students prepare and deliver speeches across a variety of NCFCA categories — from
            platform and persuasive speeches to interpretive and impromptu events.
          </ProgramCard>
          <ProgramCard
            image="/images/photo-14.webp"
            imageDescription="A Wavemakers Team Policy pair at the affirmative table during an NCFCA round"
            title="Team Policy Debate"
          >
            Two-person teams research and argue both sides of a national policy resolution,
            developing deep research skills and the ability to think on their feet.
          </ProgramCard>
          <ProgramCard
            image="/images/photo-13.webp"
            imageDescription="Two Wavemakers students presenting a case at an NCFCA debate round"
            title="Lincoln Douglas Value Debate"
          >
            This style of debate, named after the famous debates between Abraham Lincoln and Stephen
            Douglas, explores a philosophical clash of competing but desirable values.
          </ProgramCard>
        </div>
        <div className="mt-8 rounded-lg border-l-4 border-nf-accent bg-sky-50 px-4 py-3 text-sm text-nf-blue dark:bg-sky-950/40 dark:text-slate-200">
          <strong>Age requirements:</strong> Competitors must be 12–18 years old. Junior students
          ages 7–11 may attend meetings when accompanied by an older sibling.
        </div>
      </div>
    </section>
  );
}
