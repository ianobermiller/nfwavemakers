import * as stylex from '@stylexjs/stylex';
import { colors } from '../../colors.stylex.ts';
import { ProgramCard } from './ProgramCard.tsx';
export function ProgramsSection(): React.JSX.Element {
  return (
    <section {...stylex.props(styles.section)} id="programs" data-about="section">
      <div {...stylex.props(styles.container)}>
        <h2>Programs</h2>
        <p>
          Students may enroll in speech, debate, or both. Fair warning: most who start with one end
          up wanting both before the year is out.
        </p>
        <div {...stylex.props(styles.programGrid)}>
          <ProgramCard
            image="/images/photo-10.webp"
            imageDescription="A Wavemakers student delivering a speech at an NCFCA tournament"
            title="Competitive Speech"
          >
            <p>
              Students prepare and deliver speeches across a variety of NCFCA categories — from
              platform and persuasive speeches to interpretive and impromptu events.
            </p>
          </ProgramCard>
          <ProgramCard
            image="/images/photo-14.webp"
            imageDescription="A Wavemakers Team Policy pair at the affirmative table during an NCFCA round"
            title="Team Policy Debate"
          >
            <p>
              Two-person teams research and argue both sides of a national policy resolution,
              developing deep research skills and the ability to think on their feet.
            </p>
          </ProgramCard>
          <ProgramCard
            image="/images/photo-13.webp"
            imageDescription="Two Wavemakers students presenting a case at an NCFCA debate round"
            title="Lincoln Douglas Value Debate"
          >
            <p>
              This style of debate, named after the famous debates between Abraham Lincoln and
              Stephen Douglas, explores a philosophical clash of competing but desirable values.
            </p>
          </ProgramCard>
        </div>
        <div {...stylex.props(styles.eligibilityNote)}>
          <strong>Age requirements:</strong> Competitors must be 12–18 years old. Junior students
          ages 7–11 may attend meetings when accompanied by an older sibling.
        </div>
      </div>
    </section>
  );
}
const styles = stylex.create({
  section: {
    backgroundColor: colors.surfaceInset,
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
  programGrid: {
    marginTop: 'calc(var(--spacing) * 8)',
    display: 'grid',
    gap: 'calc(var(--spacing) * 5)',
    gridTemplateColumns: {
      default: null,
      '@media (width >= 40rem)': 'repeat(2, minmax(0, 1fr))',
      '@media (width >= 64rem)': 'repeat(3, minmax(0, 1fr))',
    },
  },
  eligibilityNote: {
    marginTop: 'calc(var(--spacing) * 8)',
    borderRadius: 'var(--radius-lg)',
    borderLeftStyle: 'solid',
    borderLeftWidth: '4px',
    borderColor: 'var(--color-nf-accent)',
    backgroundColor: colors.infoSurface,
    paddingLeft: 'calc(var(--spacing) * 4)',
    paddingRight: 'calc(var(--spacing) * 4)',
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.headingMuted,
  },
});
