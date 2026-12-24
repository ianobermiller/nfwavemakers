import { renderLessonMarkdown } from './renderLessonMarkdown.ts';
import * as stylex from '@stylexjs/stylex';
import { colors } from '../colors.stylex.ts';

function lessonMarkupStyles() {
  return {
    speech: stylex.props(styles.speechBadge).className ?? '',
    debate: stylex.props(styles.debateBadge).className ?? '',
    homework: stylex.props(styles.homeworkCallout).className ?? '',
    homeworkHeading: stylex.props(styles.sectionHeading, styles.homeworkHeading).className ?? '',
    elements: {
      h3: stylex.props(styles.sectionHeading).className ?? '',
      h4: stylex.props(styles.subheading).className ?? '',
      p: stylex.props(styles.paragraph).className ?? '',
      li: stylex.props(styles.listItem).className ?? '',
      ol: stylex.props(styles.orderedList).className ?? '',
      ul: stylex.props(styles.unorderedList).className ?? '',
      a: stylex.props(styles.link).className ?? '',
      strong: stylex.props(styles.emphasis).className ?? '',
    },
  };
}

export function LessonBody({
  markdown,
  xstyle,
}: {
  markdown: string;
  xstyle?: stylex.StyleXStyles;
}): React.JSX.Element {
  const classes = lessonMarkupStyles();
  const template = document.createElement('template');
  template.innerHTML = renderLessonMarkdown(markdown, classes);
  for (const [tag, elementClasses] of Object.entries(classes.elements)) {
    for (const element of template.content.querySelectorAll(tag)) {
      const className =
        tag === 'h3' && element.closest('[data-homework]')
          ? classes.homeworkHeading
          : elementClasses;
      if (className) element.classList.add(...className.split(/\s+/));
    }
  }
  return (
    <div
      {...stylex.props(xstyle, stylex.defaultMarker())}
      dangerouslySetInnerHTML={{ __html: template.innerHTML }}
    />
  );
}

const styles = stylex.create({
  sectionHeading: {
    marginTop: { default: 'calc(var(--spacing) * 7)', ':first-child': 0 },
    marginBottom: 'calc(var(--spacing) * 2.5)',
    fontSize: 'var(--text-lg)',
    lineHeight: 'var(--text-lg--line-height)',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.heading,
  },
  homeworkHeading: { marginTop: 0 },
  subheading: {
    marginTop: 'calc(var(--spacing) * 5)',
    marginBottom: 'calc(var(--spacing) * 2)',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.heading,
  },
  paragraph: { marginBottom: 'calc(var(--spacing) * 3.5)' },
  listItem: { marginBlock: 'calc(var(--spacing) * 1.5)' },
  orderedList: {
    marginBlock: 'calc(var(--spacing) * 3)',
    listStyleType: 'decimal',
    paddingLeft: 'calc(var(--spacing) * 6)',
  },
  unorderedList: {
    marginBlock: 'calc(var(--spacing) * 3)',
    listStyleType: 'disc',
    paddingLeft: 'calc(var(--spacing) * 6)',
  },
  link: {
    color: 'var(--color-nf-blue-mid)',
    textUnderlineOffset: 2,
    textDecorationLine: {
      default: null,
      '@media (hover: hover)': { default: null, [stylex.when.ancestor(':hover')]: 'underline' },
    },
  },
  emphasis: { fontWeight: 'var(--font-weight-semibold)' },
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
