import * as stylex from '@stylexjs/stylex';
import { colors } from '../../src/colors.stylex.ts';
import { SCORE_CATEGORIES, type SpeakerScores } from '../types.ts';
import { Muted } from './ui/Muted.tsx';

interface Props {
  scores: Partial<Record<keyof SpeakerScores, number | null | undefined>>;
  showTotal?: boolean;
}

export function ScoringRows({ scores, showTotal = false }: Props): React.JSX.Element {
  const total = SCORE_CATEGORIES.reduce((sum, cat) => sum + (scores[cat.key] ?? 0), 0);
  return (
    <>
      {SCORE_CATEGORIES.map((cat) => {
        const val = scores[cat.key];
        return (
          <div key={cat.key} {...stylex.props(styles.categoryRow)}>
            <Muted as="span" size="xs">
              {cat.label}
            </Muted>
            <span {...stylex.props(styles.categoryLabel)}>
              {typeof val === 'number' ? val : '—'}
            </span>
          </div>
        );
      })}
      {showTotal && (
        <div {...stylex.props(styles.totalRow)}>
          <span {...stylex.props(styles.totalLabel)}>Total</span>
          <span {...stylex.props(styles.totalValue)}>{total}</span>
        </div>
      )}
    </>
  );
}

const styles = stylex.create({
  categoryRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomStyle: {
      default: 'solid',
      ':last-child': 'solid',
    },
    borderBottomWidth: {
      default: '1px',
      ':last-child': '0px',
    },
    borderColor: colors.surfaceHover,
    paddingTop: 'calc(var(--spacing) * 0.5)',
    paddingBottom: 'calc(var(--spacing) * 0.5)',
  },
  categoryLabel: {
    minWidth: 'calc(var(--spacing) * 4)',
    textAlign: 'right',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.brand,
  },
  totalRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 'calc(var(--spacing) * 1)',
    paddingBottom: 'calc(var(--spacing) * 1)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
  },
  totalLabel: {
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.textLabel,
  },
  totalValue: {
    minWidth: 'calc(var(--spacing) * 6)',
    textAlign: 'right',
    fontWeight: 'var(--font-weight-bold)',
    color: colors.brand,
  },
});
