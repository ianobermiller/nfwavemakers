import { reviewScreenshot } from './screenshots';
import { poll, test, expect } from './fixtures';

for (const role of ['admin', 'student', 'judge'] as const) {
  test(`${role} dashboard fetches only data used by its sections @mobile`, async ({
    page,
  }, info) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.addLocatorHandler(page.getByRole('button', { name: 'Not now' }), async (button) => {
      await button.click();
    });
    const requests: URL[] = [];
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (
        request.method() === 'GET' &&
        /\/api\/collections\/(ballots|speaker_evals|debates|student_feedback_summaries|judge_open_debates)\/records$/.test(
          url.pathname,
        )
      )
        requests.push(url);
    });
    await page.goto('/ballots');
    await page.getByRole('button', { name: 'Use a password' }).click();
    const emails = {
      admin: process.env['E2E_ADMIN_EMAIL'],
      student: process.env['E2E_STUDENT_EMAIL'],
      judge: process.env['E2E_JUDGE_EMAIL'],
    };
    await page.locator('#email').fill(emails[role] ?? '');
    await page.locator('#password').fill(process.env['E2E_PASSWORD'] ?? '');
    await page.getByRole('button', { name: 'Sign In', exact: true }).click();
    await page.locator('#email').waitFor({ state: 'hidden' });
    await expect(page.getByRole('status', { name: 'Loading history', exact: true })).toHaveCount(0);
    if (role === 'student') {
      await expect(
        page.getByRole('heading', { name: 'Debate Ballots', exact: true }),
      ).toBeVisible();
      expect(requests.some((url) => url.pathname.includes('/student_feedback_summaries/'))).toBe(
        true,
      );
      expect(requests.some((url) => url.pathname.includes('/speaker_evals/'))).toBe(false);
      expect(requests.some((url) => url.pathname.includes('/debates/'))).toBe(true);
    } else {
      await expect(
        page.getByRole('heading', {
          name: 'Debate Ballots',
          exact: true,
        }),
      ).toBeVisible();
      await poll(() => requests.some((url) => url.pathname.includes('/ballots/'))).toBe(true);
      expect(requests.some((url) => url.pathname.includes('/debates/'))).toBe(role === 'judge');
      expect(requests.filter((url) => url.pathname.includes('/speaker_evals/'))).toHaveLength(0);
    }
    await expect(page.getByRole('status', { name: 'Loading history', exact: true })).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'Speech Ballots', exact: true })).toHaveCount(0);
    const nav = page.getByRole('navigation', { name: 'Ballots', exact: true });
    await expect(nav).toHaveCount(1);
    await expect(nav.getByRole('link', { name: 'Speech', exact: true })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Debates', exact: true })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Users', exact: true })).toHaveCount(
      role === 'admin' ? 1 : 0,
    );
    await expect(page.getByRole('heading', { name: 'Manage Debates', exact: true })).toHaveCount(0);
    if (role !== 'student') {
      await expect(
        page.getByRole('heading', { name: 'Upcoming Debates', exact: true }),
      ).toBeVisible();
    }
    await reviewScreenshot(page, {
      path: `/tmp/nfw-arxc-${role}-${info.project.name}.png`,
      animations: 'disabled',
      scale: 'css',
    });
    if (role !== 'student') {
      await page.getByText('Can’t find your debate?', { exact: true }).click();
      await expect(
        page.getByRole('button', {
          name: 'Add debate ballot without a scheduled debate',
          exact: true,
        }),
      ).toBeVisible();
      await reviewScreenshot(page, {
        path: `/tmp/nfw-arxc-${role}-help-${info.project.name}.png`,
        animations: 'disabled',
        scale: 'css',
      });
      await page.getByText('Can’t find your debate?', { exact: true }).click();
    }
    await nav.getByRole('link', { name: 'Speech', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Speech Ballots', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Upcoming Debates', exact: true })).toHaveCount(
      0,
    );
    await expect(page.getByRole('button', { name: 'Judge a speech', exact: true })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Speech', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await reviewScreenshot(page, {
      path: `/tmp/nfw-r4vq-${role}-speech-${info.project.name}.png`,
      fullPage: true,
    });
    await nav.getByRole('link', { name: 'Debates', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Debate Ballots', exact: true })).toBeVisible();
    await reviewScreenshot(page, {
      path: `/tmp/nfw-r4vq-${role}-debate-${info.project.name}.png`,
      fullPage: true,
    });
    if (role === 'admin') {
      for (const { label, heading } of [
        { label: 'Manage Debates', heading: 'Manage Debates' },
        { label: 'Ballots', heading: 'All Ballots' },
        { label: 'Users', heading: 'Manage Users' },
      ]) {
        const link = nav.getByRole('link', { name: label, exact: true });
        await link.click();
        await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
        await expect(link).toHaveAttribute('aria-current', 'page');
        await expect(page.getByRole('link', { name: /^←/ })).toHaveCount(0);
        await expect(page.getByRole('button', { name: /^←/ })).toHaveCount(0);
        await reviewScreenshot(page, {
          path: `/tmp/nfw-arxc-${label}-${info.project.name}.png`,
          animations: 'disabled',
          scale: 'css',
        });
      }
      for (const { path, state } of [
        { path: '/admin/new', state: 'new-debate' },
        { path: `/admin/${process.env['E2E_DEBATE_ID'] ?? ''}`, state: 'edit-debate' },
      ]) {
        await page.goto(path);
        await expect(page.locator('#debate-date')).toBeVisible();
        await expect(
          nav.getByRole('link', { name: 'Manage Debates', exact: true }),
        ).toHaveAttribute('aria-current', 'page');
        await expect(page.getByRole('link', { name: /^←/ })).toHaveCount(0);
        await expect(page.getByRole('button', { name: /^←/ })).toHaveCount(0);
        await reviewScreenshot(page, {
          path: `/tmp/nfw-arxc-${state}-${info.project.name}.png`,
          animations: 'disabled',
          scale: 'css',
        });
      }
      await page.goto('/ballots');
      await expect(
        page.getByRole('heading', { name: 'Debate Ballots', exact: true }),
      ).toBeVisible();
      await expect(nav.getByRole('link').first()).toHaveText('Speech');
      const myJudging = nav.getByRole('link', { name: 'Debates', exact: true });
      await expect(myJudging).toHaveAttribute('aria-current', 'page');
      await nav.getByRole('link', { name: 'Manage Debates', exact: true }).click();
      await expect(
        page.getByRole('heading', { name: 'Manage Debates', exact: true }),
      ).toBeVisible();
      await myJudging.click();
      await expect(page).toHaveURL(/\/dashboard$/);
      await expect(
        page.getByRole('heading', { name: 'Upcoming Debates', exact: true }),
      ).toBeVisible();
      await expect(myJudging).toHaveAttribute('aria-current', 'page');
    }
  });
}
