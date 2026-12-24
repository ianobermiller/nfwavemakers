import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';
import { openAs } from './auth';

// Exercise the CSS fallback path independently of the modern screenshot renderer.
async function removeUnsupportedCss(page: Page): Promise<void> {
  await page.evaluate(() => {
    function strip(rules: CSSRuleList, owner: CSSStyleSheet | CSSGroupingRule): void {
      for (let i = rules.length - 1; i >= 0; i--) {
        const rule = rules[i]!;
        if (
          rule.constructor.name === 'CSSPropertyRule' ||
          (rule instanceof CSSSupportsRule &&
            /color: (?:lab|lch|oklab|oklch|color|color-mix)\(/.test(rule.conditionText))
        ) {
          owner.deleteRule(i);
        } else if (rule instanceof CSSSupportsRule && rule.conditionText === 'not (translate: 0)') {
          const fallbackRules = Array.from(rule.cssRules, (fallback) => fallback.cssText);
          owner.deleteRule(i);
          for (const fallback of fallbackRules.reverse()) owner.insertRule(fallback, i);
        } else if (rule instanceof CSSGroupingRule) {
          strip(rule.cssRules, rule);
        } else if (rule instanceof CSSStyleRule) {
          for (const property of Array.from(rule.style)) {
            const value = rule.style.getPropertyValue(property);
            if (
              property === 'translate' ||
              /(?:color-mix|light-dark|oklch|oklab|lab|lch|color)\(/.test(value)
            ) {
              rule.style.removeProperty(property);
            }
          }
        }
      }
    }
    for (const sheet of document.styleSheets) strip(sheet.cssRules, sheet);
  });
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`CSS fallback keeps hero text legible and dialogs centered in ${colorScheme}`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto('/join');
    const hero = page
      .locator('section')
      .filter({ has: page.getByRole('heading', { name: 'Join Us', exact: true }) });
    await expect(hero).toBeVisible();
    await removeUnsupportedCss(page);
    await expect(hero).toHaveCSS('background-image', /linear-gradient/);
    await expect(hero).toHaveCSS('color', 'rgb(255, 255, 255)');

    await openAs(page, 'admin@example.com', '/admin-users');
    await page.getByRole('button', { name: 'Create accounts', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await removeUnsupportedCss(page);
    const bounds = await dialog.boundingBox();
    const viewport = page.viewportSize()!;
    expect(bounds).not.toBeNull();
    expect(Math.abs(bounds!.x + bounds!.width / 2 - viewport.width / 2)).toBeLessThan(1);
    expect(Math.abs(bounds!.y + bounds!.height / 2 - viewport.height / 2)).toBeLessThan(1);
    await expect(dialog).toHaveCSS(
      'background-color',
      colorScheme === 'dark' ? 'rgb(29, 41, 61)' : 'rgb(255, 255, 255)',
    );
    await expect(dialog).not.toHaveCSS('box-shadow', 'none');
  });
}
