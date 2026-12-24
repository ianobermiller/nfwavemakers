import { AboutHeading, AboutParagraph } from './AboutTypography.tsx';
import * as stylex from '@stylexjs/stylex';
import { colors } from '../../colors.stylex.ts';
export function AchievementsSection(): React.JSX.Element {
  return (
    <section {...stylex.props(styles.section, stylex.defaultMarker())} id="achievements">
      <div {...stylex.props(styles.container)}>
        <AboutHeading>2025–26 Season Achievements</AboutHeading>
        <AboutParagraph>
          Six Wavemakers qualified for the NCFCA National Championship — Daniel, Zoe, Camille,
          Cates, Trinity, and Madison. Here's what they accomplished on the national stage.
        </AboutParagraph>
        <div {...stylex.props(styles.achievementGrid)}>
          <div {...stylex.props(styles.achievementCard)}>
            <div {...stylex.props(styles.eventName)}>Team Policy Debate</div>
            <div {...stylex.props(styles.results)}>
              <span {...stylex.props(styles.podiumPlace)}>2nd</span>
            </div>
            <div {...stylex.props(styles.resultDescription)}>
              2nd place in the nation at the NCFCA National Championship.
            </div>
          </div>
          <div {...stylex.props(styles.achievementCard)}>
            <div {...stylex.props(styles.eventName)}>Extemporaneous Speaking</div>
            <div {...stylex.props(styles.results)}>
              <span {...stylex.props(styles.thirdPlace)}>3rd</span>
            </div>
            <div {...stylex.props(styles.resultDescription)}>
              3rd place nationally in Extemporaneous Speaking.
            </div>
          </div>
          <div {...stylex.props(styles.achievementCard)}>
            <div {...stylex.props(styles.eventName)}>Informative Speaking</div>
            <div {...stylex.props(styles.results)}>
              <span {...stylex.props(styles.seventhPlace)}>7th</span>
            </div>
            <div {...stylex.props(styles.resultDescription)}>
              7th place nationally in Informative Speaking.
            </div>
          </div>
          <div {...stylex.props(styles.achievementCard)}>
            <div {...stylex.props(styles.eventName)}>Apologetics &amp; TP Speaker</div>
            <div {...stylex.props(styles.results)}>
              <span {...stylex.props(styles.seventhPlace)}>9th</span>
              <span {...stylex.props(styles.seventhPlace)}>14th</span>
            </div>
            <div {...stylex.props(styles.resultDescription)}>
              9th in Apologetics and 14th in Team Policy individual speaker rankings.
            </div>
          </div>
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
  achievementGrid: {
    marginTop: 'calc(var(--spacing) * 8)',
    display: 'grid',
    gap: 'calc(var(--spacing) * 4)',
    gridTemplateColumns: {
      default: null,
      '@media (width >= 40rem)': 'repeat(2, minmax(0, 1fr))',
      '@media (width >= 64rem)': 'repeat(4, minmax(0, 1fr))',
    },
  },
  achievementCard: {
    borderRadius: 'var(--radius-xl)',
    backgroundColor: colors.surface,
    padding: 'calc(var(--spacing) * 5)',
    '--style-shadow':
      '0 1px 3px 0 var(--style-shadow-color, rgb(0 0 0 / 0.1)), 0 1px 2px -1px var(--style-shadow-color, rgb(0 0 0 / 0.1))',
    boxShadow:
      'var(--style-inset-shadow), var(--style-inset-ring-shadow), var(--style-ring-offset-shadow), var(--style-ring-shadow), var(--style-shadow)',
  },
  eventName: {
    fontWeight: 'var(--font-weight-bold)',
    color: colors.heading,
  },
  results: {
    marginTop: 'calc(var(--spacing) * 3)',
    display: 'flex',
    gap: 'calc(var(--spacing) * 2)',
  },
  podiumPlace: {
    display: 'inline-flex',
    width: 'calc(var(--spacing) * 10)',
    height: 'calc(var(--spacing) * 10)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 'calc(infinity * 1px)',
    backgroundColor: colors.borderHover,
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.announcementDetail,
  },
  resultDescription: {
    marginTop: 'calc(var(--spacing) * 3)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--leading-relaxed)',
    '--style-leading': 'var(--leading-relaxed)',
    color: colors.textMuted,
  },
  thirdPlace: {
    display: 'inline-flex',
    width: 'calc(var(--spacing) * 10)',
    height: 'calc(var(--spacing) * 10)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 'calc(infinity * 1px)',
    backgroundColor: colors.noticeSurface,
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.notice,
  },
  seventhPlace: {
    display: 'inline-flex',
    width: 'calc(var(--spacing) * 10)',
    height: 'calc(var(--spacing) * 10)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 'calc(infinity * 1px)',
    backgroundColor: colors.surfaceHover,
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.textHint,
  },
});
