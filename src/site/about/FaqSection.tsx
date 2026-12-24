import { AboutHeading } from './AboutTypography.tsx';
import * as stylex from '@stylexjs/stylex';
import { colors } from '../../colors.stylex.ts';
import { AboutLink } from './AboutLink.tsx';
import { FaqItem, FaqParagraph } from './FaqItem.tsx';
export function FaqSection(): React.JSX.Element {
  return (
    <section {...stylex.props(styles.section, stylex.defaultMarker())} id="faq">
      <div {...stylex.props(styles.container)}>
        <AboutHeading>Frequently Asked Questions</AboutHeading>
        <div {...stylex.props(styles.questions)}>
          <FaqItem question="What are the faith requirements?">
            <FaqParagraph>
              {
                'As an NCFCA club, participants are expected to align with an evangelical statement of faith, the Nicene Creed, and NCFCA position statements. Full details are available on the '
              }
              <AboutLink href="https://www.ncfca.org" target="_blank" rel="noopener">
                NCFCA website
              </AboutLink>
              .
            </FaqParagraph>
          </FaqItem>
          <FaqItem question="What are the age requirements?">
            <FaqParagraph>
              Students must be between <strong>12 and 18 years old</strong> to compete in NCFCA
              tournaments. Junior students ages 7–11 are welcome to attend club meetings when
              accompanied by an older sibling who is a member.
            </FaqParagraph>
          </FaqItem>
          <FaqItem question="When and where do you meet?">
            <FaqParagraph>
              We meet <strong>every Tuesday</strong>
              {' during the academic year (September through May) at '}
              <AboutLink
                href="https://www.google.com/maps/place/Cross+Creek+Presbyterian+Church/data=!4m2!3m1!1s0x0:0x6081a76fd27dbafc?sa=X&ved=1t:2428&ictx=111"
                target="_blank"
                rel="noopener"
              >
                Cross Creek Presbyterian Church
              </AboutLink>
              {
                ' in north St. Johns County. Speech starts at 3:30 PM and debate runs until 9:00 PM. '
              }
              <AboutLink href="/schedule">See the full schedule</AboutLink>.
            </FaqParagraph>
          </FaqItem>
          <FaqItem question="How involved do parents need to be?">
            <FaqParagraph>
              Very involved — this is <strong>not a drop-off program</strong>. Parent participation
              is essential to how the club operates. Parents attend meetings, serve as judges at
              tournaments, and help run the organization. This shared investment is part of what
              makes the community strong.
            </FaqParagraph>
          </FaqItem>
          <FaqItem question="Should my student do speech or debate?">
            <FaqParagraph>
              Students may choose either or both. Both develop different but complementary skills.
              In practice, most students who start with one end up wanting to do both as the year
              goes on — so don't be surprised if that happens!
            </FaqParagraph>
          </FaqItem>
          <FaqItem question="Do students need to be homeschooled?">
            <FaqParagraph>
              No, but the majority of our students are homeschooled. The club's Tuesday schedule and
              parent-involvement expectations tend to be a natural fit for homeschool families,
              though students from other educational backgrounds are welcome.
            </FaqParagraph>
          </FaqItem>
          <FaqItem question="Can this count for high school credit?">
            <FaqParagraph>
              Yes — depending on the effort a student puts in, participation in Wavemakers can count
              toward <strong>1–2 high school credits</strong>. Reach out to Rebekah for more details
              on how to document it for your records.
            </FaqParagraph>
          </FaqItem>
          <FaqItem question="How much does it cost?">
            <FaqParagraph>There are a few separate costs to budget for:</FaqParagraph>
            <ul {...stylex.props(styles.fees)}>
              <li {...stylex.props(styles.fee)}>
                <strong>Club membership — $150/person</strong> for the academic year.
              </li>
              <li {...stylex.props(styles.fee)}>
                <strong>NCFCA family affiliation — $160/family</strong>
                {' (qualifying affiliation for the 2026–27 season). '}
                <AboutLink
                  href="https://ncfca.org/policies/affiliation-fees/"
                  target="_blank"
                  rel="noopener"
                >
                  Details →
                </AboutLink>
              </li>
              <li {...stylex.props(styles.fee)}>
                <strong>Tournament registration</strong>
                {
                  ' — starts at $20/student entry plus per-event fees ($25–$40 for speech, $40–$45 for debate) at qualifying tournaments. Fees are higher at championship and national events. '
                }
                <AboutLink
                  href="https://ncfca.org/policies/tournament-registration-fees/"
                  target="_blank"
                  rel="noopener"
                >
                  Full fee schedule →
                </AboutLink>
              </li>
              <li {...stylex.props(styles.fee)}>
                <strong>Monument Publishing membership</strong>
                {' — Team Policy debaters are required to have an active '}
                <AboutLink
                  href="https://monumentpublishing.com/speech-debate-club-member-benefits/"
                  target="_blank"
                  rel="noopener"
                >
                  Monument Publishing membership
                </AboutLink>
                , which provides textbooks, instructional videos, research resources, and a 20%
                discount on events ($99/year or $299 lifetime).
              </li>
              <li {...stylex.props(styles.fee)}>
                <strong>Debate box</strong> — Team Policy debaters typically need a debate box for
                organizing evidence (~$100).
              </li>
              <li {...stylex.props(styles.fee)}>
                <strong>Formal attire</strong> — competitors dress professionally for tournaments;
                budget for business formal clothing if your student doesn't already have it.
              </li>
              <li {...stylex.props(styles.fee)}>
                <strong>Travel &amp; lodging</strong> — you'll cover transportation and hotel costs
                for any tournaments you attend.
              </li>
            </ul>
            <FaqParagraph>
              {'If your child receives a '}
              <AboutLink
                href="https://www.stepupforstudents.org/scholarships/personalized-education-program/"
                target="_blank"
                rel="noopener"
              >
                <strong>Personalized Education Program (PEP) Scholarship</strong>
              </AboutLink>
              {
                ' through Step Up For Students, we can provide an invoice for reimbursement of eligible expenses. Reach out to Rebekah with any questions about fees or payment.'
              }
            </FaqParagraph>
          </FaqItem>
          <FaqItem question="How do I enroll or learn more?">
            <FaqParagraph>
              Reach out to our contact below. We're happy to answer questions, share more about what
              a typical meeting looks like, and help you figure out if Wavemakers is a good fit for
              your family.
            </FaqParagraph>
          </FaqItem>
        </div>
      </div>
    </section>
  );
}
const styles = stylex.create({
  fee: {
    marginBlockStart: 0,
    marginBlockEnd: { default: null, ':not(:last-child)': 'calc(var(--spacing) * 1)' },
    '::marker': { color: 'var(--color-nf-accent)' },
  },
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
  questions: {
    marginTop: 'calc(var(--spacing) * 6)',
    display: 'flex',
    maxWidth: 'var(--container-3xl)',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 2)',
  },
  fees: {
    listStyleType: 'disc',
    paddingLeft: 'calc(var(--spacing) * 5)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    color: colors.textSecondary,
    '::marker': {
      default: null,
      color: 'var(--color-nf-accent)',
    },
    '::-webkit-details-marker': {
      default: null,
      color: 'var(--color-nf-accent)',
    },
  },
});
