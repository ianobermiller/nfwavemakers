import * as stylex from '@stylexjs/stylex';
import { ProgramCard } from './ProgramCard.tsx';
export function ClubIntroduction(): React.JSX.Element {
  return (
    <section {...stylex.props(styles.section)} id="about" data-about="section">
      <div {...stylex.props(styles.container)}>
        <h2>About Us</h2>
        <p>
          The North Florida Wavemakers is a board-run, parent-led speech and debate club affiliated
          with <strong>NCFCA</strong> (National Christian Forensics and Communication Association).
          We help students develop the skills to think clearly, speak confidently, and articulate a
          Biblical worldview with grace and conviction.
        </p>
        <p>
          Participants must align with an evangelical statement of faith, the Nicene Creed, and
          NCFCA position statements. This is an active, involved community — not a drop-off program.
          Parent participation is essential to how the club runs.
        </p>
        <p>
          The majority of our students are homeschooled. Depending on the effort a student puts in,
          participation in Wavemakers can count toward <strong>1–2 high school credits</strong>.
        </p>
        <div {...stylex.props(styles.benefitGrid)}>
          <ProgramCard
            image="/images/photo-12.webp"
            imageDescription="Wavemakers student at an NCFCA tournament debate table"
            title="Critical Thinking"
          >
            <p>
              Students learn to research, reason, and construct compelling arguments on complex
              topics.
            </p>
          </ProgramCard>
          <ProgramCard
            image="/images/photo-11.webp"
            imageDescription="Wavemakers students collaborating at the debate table"
            title="Communication"
          >
            <p>
              From persuasive speeches to cross-examination, every format sharpens how students
              express ideas.
            </p>
          </ProgramCard>
          <ProgramCard
            image="/images/photo-3.webp"
            imageDescription="Wavemakers competitors at an NCFCA tournament"
            title="Community"
          >
            <p>
              A collaborative, family-centered environment where students and parents grow together.
            </p>
          </ProgramCard>
        </div>
      </div>
    </section>
  );
}
const styles = stylex.create({
  section: {
    paddingLeft: 'calc(var(--spacing) * 5)',
    paddingRight: 'calc(var(--spacing) * 5)',
    paddingTop: 'calc(var(--spacing) * 16)',
    paddingBottom: 'calc(var(--spacing) * 16)',
  },
  container: {
    marginLeft: 'auto',
    marginRight: 'auto',
    maxWidth: 'var(--container-5xl)',
  },
  benefitGrid: {
    marginTop: 'calc(var(--spacing) * 8)',
    display: 'grid',
    gap: 'calc(var(--spacing) * 5)',
    gridTemplateColumns: {
      default: null,
      '@media (width >= 40rem)': 'repeat(2, minmax(0, 1fr))',
      '@media (width >= 64rem)': 'repeat(3, minmax(0, 1fr))',
    },
  },
});
