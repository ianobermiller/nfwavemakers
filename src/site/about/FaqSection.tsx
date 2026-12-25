import { AboutHeading } from './AboutTypography.tsx';
import { AboutLink } from './AboutLink.tsx';
import { FaqItem, FaqParagraph } from './FaqItem.tsx';

export function FaqSection(): React.JSX.Element {
  return (
    <section className="group/about px-5 py-16" id="faq">
      <div className="mx-auto max-w-5xl">
        <AboutHeading>Frequently Asked Questions</AboutHeading>
        <div className="mt-6 flex max-w-3xl flex-col gap-2">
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
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600 marker:text-nf-accent dark:text-slate-300">
              <li>
                <strong>Club membership — $150/person</strong> for the academic year.
              </li>
              <li>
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
              <li>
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
              <li>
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
              <li>
                <strong>Debate box</strong> — Team Policy debaters typically need a debate box for
                organizing evidence (~$100).
              </li>
              <li>
                <strong>Formal attire</strong> — competitors dress professionally for tournaments;
                budget for business formal clothing if your student doesn't already have it.
              </li>
              <li>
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
