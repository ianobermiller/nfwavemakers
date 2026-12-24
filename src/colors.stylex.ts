import * as stylex from '@stylexjs/stylex';

// Semantic colors preserve the same contrast and emphasis in either system theme.
export const colors = stylex.defineVars({
  border: {
    default: 'var(--color-slate-200)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-700)',
  },
  brand: {
    default: 'var(--color-nf-blue)',
    '@media (prefers-color-scheme: dark)': 'var(--color-nf-blue-d)',
  },
  textMuted: {
    default: 'var(--color-slate-500)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-400)',
  },
  surfaceHover: {
    default: 'var(--color-slate-100)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-700)',
  },
  surface: {
    default: 'var(--color-white)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-800)',
  },
  text: {
    default: 'var(--color-slate-800)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-100)',
  },
  textLabel: {
    default: 'var(--color-slate-700)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-200)',
  },
  borderHover: {
    default: 'var(--color-slate-200)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-600)',
  },
  textPlaceholder: {
    default: 'var(--color-slate-400)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-500)',
  },
  textSecondary: {
    default: 'var(--color-slate-600)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-300)',
  },
  affirmative: {
    default: 'var(--color-aff)',
    '@media (prefers-color-scheme: dark)': 'var(--color-aff-d)',
  },
  negative: {
    default: 'var(--color-neg)',
    '@media (prefers-color-scheme: dark)': 'var(--color-neg-d)',
  },
  borderStrong: {
    default: 'var(--color-slate-300)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-600)',
  },
  error: {
    default: 'var(--color-red-600)',
    '@media (prefers-color-scheme: dark)': 'var(--color-red-400)',
  },
  heading: {
    default: 'var(--color-nf-blue)',
    '@media (prefers-color-scheme: dark)': 'var(--color-white)',
  },
  surfaceSelected: {
    default: 'var(--color-nf-blue-light)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-700)',
  },
  textStrong: {
    default: 'var(--color-slate-900)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-100)',
  },
  textDetail: {
    default: 'var(--color-slate-700)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-300)',
  },
  affirmativeSurface: {
    default: 'var(--color-aff-bg)',
    '@media (prefers-color-scheme: dark)': 'var(--color-aff-bg-d)',
  },
  negativeSurface: {
    default: 'var(--color-neg-bg)',
    '@media (prefers-color-scheme: dark)': 'var(--color-neg-bg-d)',
  },
  borderSubtle: {
    default: 'var(--color-slate-200)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-white) 10%, transparent)',
  },
  surfaceInset: {
    default: 'var(--color-slate-100)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-900)',
  },
  pageBackground: {
    default: 'var(--color-slate-50)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-900)',
  },
  infoBorder: {
    default: 'var(--color-sky-200)',
    '@media (prefers-color-scheme: dark)': 'var(--color-sky-800)',
  },
  borderControl: {
    default: 'var(--color-slate-300)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-500)',
  },
  success: {
    default: 'var(--color-emerald-700)',
    '@media (prefers-color-scheme: dark)': 'var(--color-emerald-300)',
  },
  affirmativeBorder: {
    default: 'color-mix(in oklab, var(--color-aff) 40%, transparent)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-aff-d) 40%, transparent)',
  },
  selectionBorder: {
    default: 'color-mix(in oklab, var(--color-nf-blue) 40%, transparent)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-nf-blue-d) 55%, transparent)',
  },
  infoAccent: {
    default: 'var(--color-sky-500)',
    '@media (prefers-color-scheme: dark)': 'var(--color-sky-400)',
  },
  warning: {
    default: 'var(--color-amber-800)',
    '@media (prefers-color-scheme: dark)': 'var(--color-amber-200)',
  },
  warningSurface: {
    default: 'var(--color-amber-100)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-amber-900) 40%, transparent)',
  },
  link: {
    default: 'var(--color-nf-blue-mid)',
    '@media (prefers-color-scheme: dark)': 'var(--color-sky-300)',
  },
  siteBackground: {
    default: 'var(--color-slate-50)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-950)',
  },
  speechBadgeSurface: {
    default: 'var(--color-blue-100)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-sky-900) 50%, transparent)',
  },
  speechBadgeText: {
    default: 'var(--color-nf-blue)',
    '@media (prefers-color-scheme: dark)': 'var(--color-sky-100)',
  },
  warningStrong: {
    default: 'var(--color-amber-900)',
    '@media (prefers-color-scheme: dark)': 'var(--color-amber-200)',
  },
  surfaceDeep: {
    default: 'var(--color-white)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-900)',
  },
  announcementDetail: {
    default: 'var(--color-slate-600)',
    '@media (prefers-color-scheme: dark)': 'var(--color-sky-100)',
  },
  noticeSurface: {
    default: 'var(--color-orange-100)',
    '@media (prefers-color-scheme: dark)': 'var(--color-orange-950)',
  },
  notice: {
    default: 'var(--color-orange-800)',
    '@media (prefers-color-scheme: dark)': 'var(--color-orange-300)',
  },
  textHint: {
    default: 'var(--color-slate-500)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-200)',
  },
  infoSurface: {
    default: 'var(--color-sky-50)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-sky-950) 40%, transparent)',
  },
  headingMuted: {
    default: 'var(--color-nf-blue)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-200)',
  },
  selectionTint: {
    default: 'color-mix(in oklab, var(--color-nf-blue) 10%, transparent)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-nf-blue-d) 20%, transparent)',
  },
  warningTint: {
    default: 'var(--color-amber-50)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-amber-950) 30%, transparent)',
  },
  errorStrong: {
    default: 'var(--color-red-700)',
    '@media (prefers-color-scheme: dark)': 'var(--color-red-300)',
  },
  pendingBadgeSurface: {
    default: 'var(--color-amber-100)',
    '@media (prefers-color-scheme: dark)': 'var(--color-amber-900)',
  },
  pendingBadgeText: {
    default: 'var(--color-amber-900)',
    '@media (prefers-color-scheme: dark)': 'var(--color-amber-100)',
  },
  successBadgeSurface: {
    default: 'var(--color-emerald-100)',
    '@media (prefers-color-scheme: dark)': 'var(--color-emerald-800)',
  },
  successBadgeText: {
    default: 'var(--color-emerald-800)',
    '@media (prefers-color-scheme: dark)': 'var(--color-emerald-100)',
  },
  selectionHover: {
    default: 'var(--color-blue-50)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-700)',
  },
  guideSurface: {
    default: 'var(--color-sky-50)',
    '@media (prefers-color-scheme: dark)': 'var(--color-sky-950)',
  },
  guideText: {
    default: 'var(--color-sky-900)',
    '@media (prefers-color-scheme: dark)': 'var(--color-sky-100)',
  },
  successAccent: {
    default: 'var(--color-emerald-600)',
    '@media (prefers-color-scheme: dark)': 'var(--color-emerald-400)',
  },
  affirmativeTint: {
    default: 'color-mix(in oklab, var(--color-aff) 5%, transparent)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-aff-d) 10%, transparent)',
  },
  scoreSelectionSurface: {
    default: 'var(--color-nf-blue-light)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-nf-blue-d) 10%, transparent)',
  },
  scoreSelectionBorder: {
    default: 'color-mix(in oklab, var(--color-nf-blue) 20%, transparent)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-nf-blue-d) 40%, transparent)',
  },
  textInverted: {
    default: 'var(--color-slate-900)',
    '@media (prefers-color-scheme: dark)': 'var(--color-slate-50)',
  },
  surfaceMuted: {
    default: 'var(--color-slate-50)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-slate-800) 50%, transparent)',
  },
  surfaceFaint: {
    default: 'var(--color-slate-50)',
    '@media (prefers-color-scheme: dark)':
      'color-mix(in oklab, var(--color-slate-900) 50%, transparent)',
  },
});
