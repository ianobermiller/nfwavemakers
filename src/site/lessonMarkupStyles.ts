import * as stylex from '@stylexjs/stylex';
import { colors } from '../colors.stylex.ts';

export function lessonMarkupStyles() {
  return {
    speech: stylex.props(styles.speechBadge).className ?? '',
    debate: stylex.props(styles.debateBadge).className ?? '',
    homework: stylex.props(styles.homeworkCallout).className ?? '',
  };
}

const styles = stylex.create({
  speechBadge: {
    marginRight: 'calc(var(--spacing) * 1.5)',
    display: 'inline-block',
    borderRadius: '0.25rem',
    backgroundColor: colors.speechBadgeSurface,
    paddingLeft: 'calc(var(--spacing) * 1.5)',
    paddingRight: 'calc(var(--spacing) * 1.5)',
    paddingTop: '1px',
    paddingBottom: '1px',
    verticalAlign: 'middle',
    fontSize: '0.68rem',
    fontWeight: 'var(--font-weight-bold)',
    letterSpacing: 'var(--tracking-wider)',
    color: colors.speechBadgeText,
    textTransform: 'uppercase',
  },
  debateBadge: {
    marginRight: 'calc(var(--spacing) * 1.5)',
    display: 'inline-block',
    borderRadius: '0.25rem',
    backgroundColor: colors.warningSurface,
    paddingLeft: 'calc(var(--spacing) * 1.5)',
    paddingRight: 'calc(var(--spacing) * 1.5)',
    paddingTop: '1px',
    paddingBottom: '1px',
    verticalAlign: 'middle',
    fontSize: '0.68rem',
    fontWeight: 'var(--font-weight-bold)',
    letterSpacing: 'var(--tracking-wider)',
    color: colors.warningStrong,
    textTransform: 'uppercase',
  },
  homeworkCallout: {
    marginTop: 'calc(var(--spacing) * 6)',
    borderTopRightRadius: 'var(--radius-lg)',
    borderBottomRightRadius: 'var(--radius-lg)',
    borderLeftStyle: 'solid',
    borderLeftWidth: '4px',
    borderColor: 'var(--color-amber-500)',
    backgroundColor: colors.surfaceDeep,
    paddingLeft: 'calc(var(--spacing) * 5)',
    paddingRight: 'calc(var(--spacing) * 5)',
    paddingTop: 'calc(var(--spacing) * 4)',
    paddingBottom: 'calc(var(--spacing) * 1)',
    '--style-shadow':
      '0 1px 3px 0 var(--style-shadow-color, rgb(0 0 0 / 0.1)), 0 1px 2px -1px var(--style-shadow-color, rgb(0 0 0 / 0.1))',
    boxShadow:
      'var(--style-inset-shadow), var(--style-inset-ring-shadow), var(--style-ring-offset-shadow), var(--style-ring-shadow), var(--style-shadow)',
  },
});
