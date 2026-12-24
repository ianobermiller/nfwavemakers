import * as stylex from '@stylexjs/stylex';
import { useEffect } from 'react';
import { HeroLink } from './HeroLink.tsx';
import { PageHero } from './PageHero.tsx';
import { SiteLayout } from './SiteLayout.tsx';

export function JoinPage(): React.JSX.Element {
  useEffect(() => {
    document.title = 'Join Us — North Florida Wavemakers';
  }, []);
  return (
    <SiteLayout current="join">
      <PageHero
        lead="Interested in joining, or have questions? Reach out to our club coordinator."
        title="Join Us"
      />
      <section {...stylex.props(styles.contactSection)}>
        <div {...stylex.props(styles.container)}>
          <div {...stylex.props(styles.contactGrid)}>
            <HeroLink
              href="https://forms.gle/rQ8qeZQgbuJhdAGq7"
              target="_blank"
              rel="noopener noreferrer"
            >
              Request More Information →
            </HeroLink>
            <HeroLink
              href="https://docs.google.com/forms/d/e/1FAIpQLSdBPD9Ich6SrqcRPW6UxAfQy86RSRtf67yCWMti78QEucDKpg/viewform"
              target="_blank"
              rel="noopener noreferrer"
              variant="outline"
            >
              Register for 2026–27 Season →
            </HeroLink>
          </div>
          <div {...stylex.props(styles.contactCard)}>
            <div {...stylex.props(styles.contactName)}>Rebekah Behrens</div>
            <div {...stylex.props(styles.contactDetails)}>
              <a href="mailto:info@nfwavemakers.com" {...stylex.props(styles.emailLink)}>
                <MailIcon />
                info@nfwavemakers.com
              </a>
              <a href="tel:+15597507704" {...stylex.props(styles.emailLink)}>
                <PhoneIcon />
                559-750-7704
              </a>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

function MailIcon(): React.JSX.Element {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      {...stylex.props(styles.emailIcon)}
      aria-hidden="true"
    >
      <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
      <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
    </svg>
  );
}

function PhoneIcon(): React.JSX.Element {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 20 20"
      fill="currentColor"
      {...stylex.props(styles.emailIcon)}
      aria-hidden="true"
    >
      <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
    </svg>
  );
}

const styles = stylex.create({
  contactSection: {
    backgroundColor: 'var(--color-nf-blue)',
    paddingLeft: 'calc(var(--spacing) * 5)',
    paddingRight: 'calc(var(--spacing) * 5)',
    paddingTop: 'calc(var(--spacing) * 12)',
    paddingBottom: 'calc(var(--spacing) * 12)',
    color: 'var(--color-white)',
  },
  container: {
    marginLeft: 'auto',
    marginRight: 'auto',
    maxWidth: 'var(--container-5xl)',
  },
  contactGrid: {
    display: 'flex',
    flexDirection: {
      default: 'column',
      '@media (width >= 40rem)': 'row',
    },
    gap: 'calc(var(--spacing) * 3)',
    flexWrap: {
      default: null,
      '@media (width >= 40rem)': 'wrap',
    },
  },
  contactCard: {
    marginTop: 'calc(var(--spacing) * 6)',
    maxWidth: 'var(--container-md)',
    borderRadius: 'var(--radius-xl)',
    borderStyle: 'solid',
    borderWidth: '1px',
    borderColor: 'color-mix(in oklab, var(--color-white) 15%, transparent)',
    backgroundColor: 'color-mix(in oklab, var(--color-white) 5%, transparent)',
    padding: 'calc(var(--spacing) * 8)',
  },
  contactName: {
    marginBottom: 'calc(var(--spacing) * 4)',
    fontSize: 'var(--text-xl)',
    lineHeight: 'var(--style-leading, var(--text-xl--line-height))',
    fontWeight: 'var(--font-weight-bold)',
  },
  contactDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'calc(var(--spacing) * 3)',
  },
  emailLink: {
    display: 'flex',
    alignItems: 'center',
    gap: 'calc(var(--spacing) * 2)',
    color: {
      default: 'var(--color-sky-200)',
      '@media (hover: hover)': {
        default: null,
        ':hover': 'var(--color-white)',
      },
    },
    textDecorationLine: {
      default: 'none',
      '@media (hover: hover)': {
        default: null,
        ':hover': 'none',
      },
    },
  },
  emailIcon: {
    width: 'calc(var(--spacing) * 5)',
    height: 'calc(var(--spacing) * 5)',
    flexShrink: 0,
  },
});
