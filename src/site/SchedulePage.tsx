import * as stylex from '@stylexjs/stylex';
import { colors } from '../colors.stylex.ts';
import { useEffect } from 'react';
import { navigate } from '../hooks/useHashRoute.ts';
import { PageHero } from './PageHero.tsx';
import { SiteLayout } from './SiteLayout.tsx';
import { Muted } from '../../ballots/components/ui/Muted.tsx';

const CHURCH =
  'https://www.google.com/maps/place/Cross+Creek+Presbyterian+Church/data=!4m2!3m1!1s0x0:0x6081a76fd27dbafc?sa=X&ved=1t:2428&ictx=111';
const MEETINGS = [
  ['Speech', '3:30 – 5:30 PM'],
  ['Dinner', '5:30 – 6:15 PM'],
  ['Clean Up', '6:15 – 6:30 PM'],
  ['Debate', '6:30 – 9:00 PM'],
] as const;
interface Tournament {
  date: string;
  name: string;
  loc: string;
  href: string;
}

const REGIONAL: Tournament[] = [
  {
    date: 'Jan 5–7, 2027',
    name: 'West Palm Beach Qualifier',
    loc: 'Palm Beach Atlantic',
    href: 'https://ncfca.org/tournaments/west-palm-beach-fl-qualifier/',
  },
  {
    date: 'Feb 16–18, 2027',
    name: 'Jacksonville Qualifier',
    loc: 'Aspire Church',
    href: 'https://ncfca.org/tournaments/jacksonville-fl-qualifier/',
  },
  {
    date: 'Mar 3–5, 2027',
    name: 'Sanford Qualifier',
    loc: 'Reformation Bible College',
    href: 'https://ncfca.org/tournaments/sanford-fl-qualifier/',
  },
  {
    date: 'Apr 8–9, 2027',
    name: 'Starke Qualifier',
    loc: 'Madison Street Baptist Church',
    href: 'https://ncfca.org/tournaments/starke-fl-qualifier/',
  },
  {
    date: 'May 11–13, 2027',
    name: 'Regional Championship',
    loc: 'Florida College, Tampa',
    href: 'https://ncfca.org/tournaments/tampa-fl-region-15-championship/',
  },
];
const NATIONAL: Tournament[] = [
  {
    date: 'Nov 7, 2026',
    name: 'Sarasota Practice',
    loc: 'The Tabernacle Church',
    href: 'https://ncfca.org/tournaments/sarasota-fl-practice-touranment/',
  },
  {
    date: 'Nov 10, 2026',
    name: 'Online Fall Speech Practice',
    loc: 'Online',
    href: 'https://ncfca.org/tournaments/online-fall-speech-practice/',
  },
  {
    date: 'Nov 12, 2026',
    name: 'Online Fall Debate Practice',
    loc: 'Online',
    href: 'https://ncfca.org/tournaments/online-fall-debate-practice/',
  },
  {
    date: 'Dec 8–11, 2026',
    name: 'Online National Fall Open',
    loc: 'Online · Debate / Limited Prep',
    href: 'https://ncfca.org/tournaments/online-national-fall-open/',
  },
  {
    date: 'Jan 20–23, 2027',
    name: 'Online National Winter Open',
    loc: 'Online · Speech & Debate',
    href: 'https://ncfca.org/tournaments/online-national-winter-open/',
  },
  {
    date: 'Feb 1–4, 2027',
    name: 'Black Mountain National Open',
    loc: 'Ridgecrest Conference Center',
    href: 'https://ncfca.org/tournaments/black-mountain-nc-open/',
  },
  {
    date: 'Mar 3–6, 2027',
    name: 'Cedarville National Open',
    loc: 'Cedarville University',
    href: 'https://ncfca.org/tournaments/cedarville-oh-national-open/',
  },
  {
    date: 'Apr 20–23, 2027',
    name: 'Online National Spring Open',
    loc: 'Online · Speech & Debate',
    href: 'https://ncfca.org/tournaments/online-national-spring-open/',
  },
  {
    date: 'Jun 13–18, 2027',
    name: 'National Championship',
    loc: 'Anderson University, SC',
    href: 'https://ncfca.org/tournaments/national-championship-2027/',
  },
];
function EventList({ events }: { events: Tournament[] }): React.JSX.Element {
  return (
    <ul {...stylex.props(styles.eventList)}>
      {events.map((event) => (
        <li key={event.name} {...stylex.props(styles.eventRow)}>
          <span {...stylex.props(styles.eventDate)}>{event.date}</span>
          <span>
            <a
              href={event.href}
              target="_blank"
              rel="noopener noreferrer"
              {...stylex.props(styles.eventLink)}
            >
              {event.name}
            </a>
            <Muted as="span" size="xs" xstyle={styles.eventLocation}>
              {event.loc}
            </Muted>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SchedulePage(): React.JSX.Element {
  useEffect(() => {
    document.title = 'Schedule — North Florida Wavemakers';
  }, []);
  return (
    <SiteLayout current="schedule">
      <PageHero
        lead="Tuesday meetings at Cross Creek, and the 2026–27 tournaments our members attend."
        leadStyle={styles.heroLead}
        title="Schedule"
      />

      <section {...stylex.props(styles.contentSection)}>
        <div {...stylex.props(styles.container)}>
          <h2 {...stylex.props(styles.meetingsHeading)}>Weekly meetings</h2>
          <p {...stylex.props(styles.meetingDescription)}>
            Meetings are held <strong>every Tuesday</strong> from September through May at{' '}
            <a
              href={CHURCH}
              target="_blank"
              rel="noopener noreferrer"
              {...stylex.props(styles.churchLink)}
            >
              Cross Creek Presbyterian Church
            </a>{' '}
            in north St. Johns County, near Race Track Road off Route 13.
          </p>
          <table {...stylex.props(styles.meetingTable)}>
            <tbody>
              {MEETINGS.map(([label, time]) => (
                <tr key={label} {...stylex.props(stylex.defaultMarker())}>
                  <td {...stylex.props(styles.meetingCell, styles.meetingLabel)}>{label}</td>
                  <td {...stylex.props(styles.meetingCell, styles.meetingTime)}>{time}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Muted xstyle={styles.firstMeeting}>
            First meeting of the 2026–27 year: <strong>Tuesday, September 15, 2026</strong>
          </Muted>
          <p {...stylex.props(styles.holidayNote)}>
            <a
              href="/lessons"
              {...stylex.props(styles.churchLink)}
              onClick={(event) => {
                event.preventDefault();
                navigate('lessons');
              }}
            >
              Lesson topics and homework →
            </a>
          </p>

          <h2 {...stylex.props(styles.tournamentsHeading)}>2026–27 tournaments</h2>
          <div {...stylex.props(styles.tournamentGrid)}>
            <div {...stylex.props(styles.tournamentGroup)}>
              <h3 {...stylex.props(styles.regionHeading)}>Regional</h3>
              <EventList events={REGIONAL} />
              <Muted xstyle={styles.firstMeeting}>
                <a
                  href="https://ncfca.org/tournaments?_region=region-15"
                  target="_blank"
                  rel="noopener noreferrer"
                  {...stylex.props(styles.churchLink)}
                >
                  Region 15 on NCFCA →
                </a>
              </Muted>
            </div>
            <div {...stylex.props(styles.tournamentGroup)}>
              <h3 {...stylex.props(styles.regionHeading)}>National</h3>
              <EventList events={NATIONAL} />
              <Muted xstyle={styles.firstMeeting}>
                <a
                  href="https://ncfca.org/tournaments?_e=0&_region=national"
                  target="_blank"
                  rel="noopener noreferrer"
                  {...stylex.props(styles.churchLink)}
                >
                  National events on NCFCA →
                </a>
              </Muted>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

const styles = stylex.create({
  meetingCell: {
    borderBottomStyle: 'solid',
    borderBottomWidth: { default: 1, [stylex.when.ancestor(':last-child')]: 0 },
    borderColor: colors.borderSubtle,
    paddingBlock: 'calc(var(--spacing) * 2)',
  },
  meetingLabel: { fontWeight: 'var(--font-weight-semibold)', color: colors.heading },
  meetingTime: { textAlign: 'right', color: 'var(--color-slate-200)' },
  eventList: {
    marginTop: 'calc(var(--spacing) * 4)',
  },
  eventRow: {
    borderBottomStyle: 'solid',
    borderBottomWidth: { default: 1, ':last-child': 0 },
    borderColor: colors.borderSubtle,
    display: 'flex',
    flexDirection: {
      default: 'column',
      '@media (width >= 40rem)': 'row',
    },
    gap: {
      default: 'calc(var(--spacing) * 0.5)',
      '@media (width >= 40rem)': 'calc(var(--spacing) * 4)',
    },
    paddingTop: 'calc(var(--spacing) * 3)',
    paddingBottom: 'calc(var(--spacing) * 3)',
  },
  eventDate: {
    flexShrink: 0,
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--color-nf-accent)',
    width: {
      default: null,
      '@media (width >= 40rem)': 'calc(var(--spacing) * 36)',
    },
  },
  eventLink: {
    color: colors.text,
    textDecorationLine: {
      default: null,
      '@media (hover: hover)': {
        default: null,
        ':hover': 'underline',
      },
    },
  },
  eventLocation: {
    display: 'block',
  },
  heroLead: {
    textWrap: 'balance',
  },
  contentSection: {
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
  meetingsHeading: {
    fontSize: 'var(--text-3xl)',
    lineHeight: 'var(--style-leading, var(--text-3xl--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.heading,
  },
  meetingDescription: {
    marginTop: 'calc(var(--spacing) * 4)',
    maxWidth: 'var(--container-3xl)',
    '--style-leading': 'var(--leading-relaxed)',
    lineHeight: 'var(--leading-relaxed)',
    textWrap: 'balance',
    color: colors.textSecondary,
  },
  churchLink: {
    color: 'var(--color-nf-blue-mid)',
    textDecorationLine: {
      default: null,
      '@media (hover: hover)': {
        default: null,
        ':hover': 'underline',
      },
    },
  },
  meetingTable: {
    marginTop: 'calc(var(--spacing) * 6)',
    width: '100%',
    maxWidth: 'calc(var(--spacing) * 50)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
  },
  firstMeeting: {
    marginTop: 'calc(var(--spacing) * 4)',
  },
  holidayNote: {
    marginTop: 'calc(var(--spacing) * 2)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
  },
  tournamentsHeading: {
    marginTop: 'calc(var(--spacing) * 16)',
    fontSize: 'var(--text-3xl)',
    lineHeight: 'var(--style-leading, var(--text-3xl--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.heading,
  },
  tournamentGrid: {
    marginTop: 'calc(var(--spacing) * 6)',
    display: 'grid',
    gap: 'calc(var(--spacing) * 5)',
    gridTemplateColumns: {
      default: null,
      '@media (width >= 48rem)': 'repeat(2, minmax(0, 1fr))',
    },
  },
  tournamentGroup: {
    borderRadius: 'var(--radius-xl)',
    backgroundColor: colors.surface,
    padding: 'calc(var(--spacing) * 6)',
    '--style-shadow':
      '0 1px 3px 0 var(--style-shadow-color, rgb(0 0 0 / 0.1)), 0 1px 2px -1px var(--style-shadow-color, rgb(0 0 0 / 0.1))',
    boxShadow:
      'var(--style-inset-shadow), var(--style-inset-ring-shadow), var(--style-ring-offset-shadow), var(--style-ring-shadow), var(--style-shadow)',
  },
  regionHeading: {
    fontSize: 'var(--text-lg)',
    lineHeight: 'var(--style-leading, var(--text-lg--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.heading,
  },
});
