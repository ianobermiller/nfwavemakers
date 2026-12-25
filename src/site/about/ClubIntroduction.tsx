import { AboutHeading, AboutParagraph } from './AboutTypography.tsx';
import { ProgramCard } from './ProgramCard.tsx';

export function ClubIntroduction(): React.JSX.Element {
  return (
    <section className="group/about px-5 py-16" id="about">
      <div className="mx-auto max-w-5xl">
        <AboutHeading>About Us</AboutHeading>
        <AboutParagraph>
          The North Florida Wavemakers is a board-run, parent-led speech and debate club affiliated
          with <strong>NCFCA</strong> (National Christian Forensics and Communication Association).
          We help students develop the skills to think clearly, speak confidently, and articulate a
          Biblical worldview with grace and conviction.
        </AboutParagraph>
        <AboutParagraph>
          Participants must align with an evangelical statement of faith, the Nicene Creed, and
          NCFCA position statements. This is an active, involved community — not a drop-off program.
          Parent participation is essential to how the club runs.
        </AboutParagraph>
        <AboutParagraph>
          The majority of our students are homeschooled. Depending on the effort a student puts in,
          participation in Wavemakers can count toward <strong>1–2 high school credits</strong>.
        </AboutParagraph>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <ProgramCard
            image="/images/photo-12.webp"
            imageDescription="Wavemakers student at an NCFCA tournament debate table"
            title="Critical Thinking"
          >
            Students learn to research, reason, and construct compelling arguments on complex
            topics.
          </ProgramCard>
          <ProgramCard
            image="/images/photo-11.webp"
            imageDescription="Wavemakers students collaborating at the debate table"
            title="Communication"
          >
            From persuasive speeches to cross-examination, every format sharpens how students
            express ideas.
          </ProgramCard>
          <ProgramCard
            image="/images/photo-3.webp"
            imageDescription="Wavemakers competitors at an NCFCA tournament"
            title="Community"
          >
            A collaborative, family-centered environment where students and parents grow together.
          </ProgramCard>
        </div>
      </div>
    </section>
  );
}
