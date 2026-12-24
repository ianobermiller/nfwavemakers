# Styling the app

Components use `@stylexjs/stylex` directly. Name styles for their role (`lessonNavigation`, `selectedScore`, `trigger`), keep `const styles = stylex.create(...)` at the bottom of the file, and compose them with `stylex.props`. Shared controls accept a typed `xstyle` prop. Use CSS shorthands when they preserve override behavior; individual sides remain useful for asymmetric spacing and composed overrides.

`src/colors.stylex.ts` defines semantic colors with system light/dark variants. Use tokens such as `colors.textMuted`, `colors.surface`, and `colors.border` rather than repeating theme media queries in components. Palette values and the global reset live in `src/index.css`. Scoped data attributes cover descendant typography for Markdown and shared tables. About content is composed from React components in `src/site/about/`.

StyleX output and global CSS use the same older-browser targets in `scripts/downlevel-css.ts`. Keep CSS layers disabled for those browsers.

## Visual regression checks

Run `npm run test:visual` on macOS to compare the original app screenshots. The suite covers 48 screen states in both themes on desktop and mobile, plus the expanded mobile navigation (194 comparisons). It uses isolated PocketBase data, a fixed date, loaded fonts/images, settled scroll positions, and zero allowed pixel differences. Only the build timestamp is masked. Baselines were captured from the app before migration; never update them to accept an unexplained rendering change.

`npm run test:e2e` runs the full behavior and integration suite separately from the platform-specific visual baselines. Browser tests select accessible controls and content rather than generated style class names.
