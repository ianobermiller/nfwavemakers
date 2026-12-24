import * as stylex from '@stylexjs/stylex';

interface Props {
  name: string;
  imageURL?: string | undefined;
  size?: 'xs' | 'sm' | 'md' | 'lg' | undefined;
  xstyle?: stylex.StyleXStyles | undefined;
}

const SIZE_PX = {
  xs: 20,
  sm: 32,
  md: 40,
  lg: 80,
};

// Palette for the initials fallback. Each entry reads well with white text in
// both light and dark mode. A name's color is chosen deterministically so the
// same person keeps the same color everywhere.

function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

function fallbackColor(name: string): stylex.StyleXStyles {
  const key = name.trim().toLowerCase();
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) | 0;
  }
  return (
    [
      styles.red,
      styles.orange,
      styles.amber,
      styles.green,
      styles.teal,
      styles.cyan,
      styles.blue,
      styles.indigo,
      styles.violet,
      styles.purple,
      styles.pink,
      styles.rose,
    ][
      Math.abs(hash) %
        [
          styles.red,
          styles.orange,
          styles.amber,
          styles.green,
          styles.teal,
          styles.cyan,
          styles.blue,
          styles.indigo,
          styles.violet,
          styles.purple,
          styles.pink,
          styles.rose,
        ].length
    ] ?? styles.blue
  );
}

export function Avatar({ name, imageURL, size = 'md', xstyle }: Props): React.JSX.Element {
  const sizeClass = {
    xs: styles.extraSmall,
    sm: styles.small,
    md: styles.medium,
    lg: styles.large,
  }[size];
  const base = [styles.avatar, sizeClass, xstyle ?? null];
  if (imageURL) {
    return (
      <img
        src={imageURL}
        alt={name}
        {...stylex.props(base, styles.photo)}
        width={SIZE_PX[size]}
        height={SIZE_PX[size]}
      />
    );
  }
  return (
    <div {...stylex.props(base, fallbackColor(name), styles.initials)} aria-label={name}>
      {initials(name)}
    </div>
  );
}

const styles = stylex.create({
  extraSmall: {
    height: 'calc(var(--spacing) * 5)',
    width: 'calc(var(--spacing) * 5)',
    fontSize: '10px',
  },
  small: {
    height: 'calc(var(--spacing) * 8)',
    width: 'calc(var(--spacing) * 8)',
    fontSize: 'var(--text-xs)',
    lineHeight: 'var(--style-leading, var(--text-xs--line-height))',
  },
  medium: {
    height: 'calc(var(--spacing) * 10)',
    width: 'calc(var(--spacing) * 10)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--style-leading, var(--text-sm--line-height))',
  },
  large: {
    height: 'calc(var(--spacing) * 20)',
    width: 'calc(var(--spacing) * 20)',
    fontSize: 'var(--text-2xl)',
    lineHeight: 'var(--style-leading, var(--text-2xl--line-height))',
  },
  red: {
    backgroundColor: {
      default: 'var(--color-red-500)',
      '@media (prefers-color-scheme: dark)': 'var(--color-red-600)',
    },
  },
  orange: {
    backgroundColor: {
      default: 'var(--color-orange-500)',
      '@media (prefers-color-scheme: dark)': 'var(--color-orange-600)',
    },
  },
  amber: {
    backgroundColor: {
      default: 'var(--color-amber-500)',
      '@media (prefers-color-scheme: dark)': 'var(--color-amber-600)',
    },
  },
  green: {
    backgroundColor: {
      default: 'var(--color-green-600)',
      '@media (prefers-color-scheme: dark)': 'var(--color-green-700)',
    },
  },
  teal: {
    backgroundColor: {
      default: 'var(--color-teal-600)',
      '@media (prefers-color-scheme: dark)': 'var(--color-teal-700)',
    },
  },
  cyan: {
    backgroundColor: {
      default: 'var(--color-cyan-600)',
      '@media (prefers-color-scheme: dark)': 'var(--color-cyan-700)',
    },
  },
  blue: {
    backgroundColor: {
      default: 'var(--color-blue-600)',
      '@media (prefers-color-scheme: dark)': 'var(--color-blue-700)',
    },
  },
  indigo: {
    backgroundColor: {
      default: 'var(--color-indigo-500)',
      '@media (prefers-color-scheme: dark)': 'var(--color-indigo-600)',
    },
  },
  violet: {
    backgroundColor: {
      default: 'var(--color-violet-500)',
      '@media (prefers-color-scheme: dark)': 'var(--color-violet-600)',
    },
  },
  purple: {
    backgroundColor: {
      default: 'var(--color-purple-500)',
      '@media (prefers-color-scheme: dark)': 'var(--color-purple-600)',
    },
  },
  pink: {
    backgroundColor: {
      default: 'var(--color-pink-500)',
      '@media (prefers-color-scheme: dark)': 'var(--color-pink-600)',
    },
  },
  rose: {
    backgroundColor: {
      default: 'var(--color-rose-500)',
      '@media (prefers-color-scheme: dark)': 'var(--color-rose-600)',
    },
  },
  avatar: {
    flexShrink: 0,
    overflow: 'hidden',
    borderRadius: 'calc(infinity * 1px)',
  },
  photo: {
    objectFit: 'cover',
  },
  initials: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'var(--font-weight-semibold)',
    color: 'var(--color-white)',
    WebkitUserSelect: 'none',
    userSelect: 'none',
  },
});
