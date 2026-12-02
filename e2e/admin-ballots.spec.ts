import { reviewScreenshot } from './screenshots';
import { test, expect, type Page } from './fixtures';
import PocketBase from 'pocketbase';

async function database() {
  const pb = new PocketBase(process.env['POCKETBASE_TEST_URL']);
  pb.autoCancellation(false);
  await pb
    .collection('_superusers')
    .authWithPassword(
      process.env['PB_SUPERUSER_EMAIL'] ?? '',
      process.env['PB_SUPERUSER_PASSWORD'] ?? '',
    );
  return pb;
}

async function signIn(page: Page) {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/admin-ballots');
  await page.getByRole('button', { name: 'Use a password' }).click();
  await page.locator('#email').fill(process.env['E2E_ADMIN_EMAIL'] ?? '');
  await page.locator('#password').fill(process.env['E2E_PASSWORD'] ?? '');
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await page.locator('#email').waitFor({ state: 'hidden' });
  const notNow = page.getByRole('button', { name: 'Not now' });
  if (await notNow.isVisible()) await notNow.click();
  await page.goto('/admin-ballots');
  await expect(page.getByRole('heading', { name: 'All Ballots', exact: true })).toBeVisible();
}

test(
  'one table switches ballot type and filters by speaker or judge',
  { tag: '@mobile' },
  async ({ page }, info) => {
    const pb = await database();
    const student = await pb.collection('users').getFirstListItem('email = "student@example.com"');
    const judge = await pb.collection('users').getFirstListItem('email = "judge@example.com"');
    const other = await pb.collection('users').getFirstListItem('email = "admin@example.com"');
    const speech = await pb.collection('speech_ballots').create({
      judge: judge.id,
      speakers: [student.id],
      title: 'A brighter tomorrow',
      date: '2026-12-01',
      event: 'persuasive',
    });
    const unlinked = await pb
      .collection('ballots')
      .create({ judge: judge.id, debate: '', submitted_at: '2026-12-01 12:00:00.000Z' });
    const partner = await pb.collection('users').getFirstListItem('email = "partner@example.com"');
    const teamDebate = await pb.collection('debates').create({
      date: '2026-12-01',
      room: 'Team formatting',
      event: 'tp',
      aff_team: [student.id, partner.id],
      neg_team: [judge.id, other.id],
      judges: [other.id],
    });
    const teamBallot = await pb
      .collection('ballots')
      .create({ debate: teamDebate.id, judge: other.id, submitted_at: '2026-12-01 12:00:00.000Z' });
    try {
      await signIn(page);
      await expect(page.getByRole('radio', { name: 'Speech', exact: true })).toHaveAttribute(
        'aria-checked',
        'true',
      );
      await expect(page.getByRole('table')).toHaveCount(1);
      await expect(page.getByText('A brighter tomorrow', { exact: false })).toBeVisible();
      await reviewScreenshot(page, {
        path: `/tmp/nfw-q064-speech-${info.project.name}.png`,
        fullPage: true,
        animations: 'disabled',
      });
      const toggle = page.getByRole('radiogroup', { name: 'Ballot type' });
      const speechButton = page.getByRole('radio', { name: 'Speech', exact: true });
      const debateButton = page.getByRole('radio', { name: 'Debate', exact: true });
      const filter = page.getByRole('combobox', { name: 'User', exact: true });
      await toggle.locator('..').screenshot({
        path: `/tmp/nfw-q064-controls-speech-${info.project.name}.png`,
        scale: 'css',
        animations: 'disabled',
      });
      const toggleBounds = await toggle.boundingBox();
      const filterBounds = await filter.boundingBox();
      const speechBounds = await speechButton.boundingBox();
      const debateBounds = await debateButton.boundingBox();
      expect(toggleBounds?.height).toBe(filterBounds?.height);
      expect(speechBounds?.width).toBe(debateBounds?.width);
      expect(speechBounds?.height).toBe(debateBounds?.height);
      if (!info.project.use.isMobile) expect(toggleBounds?.y).toBe(filterBounds?.y);
      await debateButton.click();
      await expect(page.getByRole('table', { name: 'Debate ballots', exact: true })).toBeVisible();
      expect(await speechButton.boundingBox()).toEqual(speechBounds);
      expect(await debateButton.boundingBox()).toEqual(debateBounds);
      await toggle.locator('..').screenshot({
        path: `/tmp/nfw-q064-controls-debate-${info.project.name}.png`,
        scale: 'css',
        animations: 'disabled',
      });
      await speechButton.click();
      await expect(page.getByRole('table', { name: 'Speech ballots', exact: true })).toBeVisible();
      expect(await speechButton.boundingBox()).toEqual(speechBounds);
      expect(await debateButton.boundingBox()).toEqual(debateBounds);
      async function selectUser(name: string): Promise<void> {
        await filter.click();
        await filter.fill(name);
        await page.getByRole('option', { name: name || 'All users', exact: true }).click();
      }
      await filter.click();
      await filter.fill('Alice');
      await expect(page.getByRole('option', { name: 'Alice Student', exact: true })).toBeVisible();
      await expect(page.getByRole('option', { name: 'Bob Judge', exact: true })).toHaveCount(0);
      await reviewScreenshot(page, {
        path: `/tmp/nfw-q064-search-users-${info.project.name}.png`,
        fullPage: true,
        scale: 'css',
        animations: 'disabled',
      });
      await filter.fill('No matching person');
      await expect(page.getByText('No users found', { exact: true })).toBeVisible();
      await reviewScreenshot(page, {
        path: `/tmp/nfw-q064-search-empty-${info.project.name}.png`,
        fullPage: true,
        scale: 'css',
        animations: 'disabled',
      });
      await selectUser(String(student['name']));
      await expect(page.getByText('A brighter tomorrow', { exact: false })).toBeVisible();
      await selectUser(String(judge['name']));
      await expect(page.getByText('A brighter tomorrow', { exact: false })).toBeVisible();
      await selectUser(String(other['name']));
      await expect(page.getByText('No speech ballots found.')).toBeVisible();
      await reviewScreenshot(page, {
        path: `/tmp/nfw-q064-empty-${info.project.name}.png`,
        fullPage: true,
        animations: 'disabled',
      });
      await selectUser('');
      await page.getByRole('radio', { name: 'Debate', exact: true }).click();
      await expect(page.getByRole('table')).toHaveCount(1);
      await expect(page.locator(`#ballot-btn-${unlinked.id}`)).toBeVisible();
      await expect(page.locator(`#ballot-btn-${teamBallot.id}`)).toContainText(
        'Student, A. / Partner, D. vs Judge, B. / Admin, C.',
      );

      await expect(page.getByRole('button', { name: 'Stranded', exact: true })).toHaveCount(0);
      await reviewScreenshot(page, {
        path: `/tmp/nfw-q064-debate-${info.project.name}.png`,
        fullPage: true,
        animations: 'disabled',
      });
      await selectUser(String(student['name']));
      await expect(page.locator(`#ballot-btn-${unlinked.id}`)).toHaveCount(0);
      const ballot = page.locator('[id^="ballot-btn-"]').first();
      await expect(ballot).toBeVisible();
      await ballot.click();
      await expect(
        page.getByText('Affirmative had stronger evidence.', { exact: true }),
      ).toBeVisible();
      await reviewScreenshot(page, {
        path: `/tmp/nfw-q064-filtered-${info.project.name}.png`,
        fullPage: true,
        animations: 'disabled',
      });
      await selectUser(String(judge['name']));
      await expect(page.locator(`#ballot-btn-${unlinked.id}`)).toBeVisible();
      const row = page.locator(`#ballot-btn-${unlinked.id}`).locator('xpath=ancestor::tr');
      await expect(page.getByRole('menuitem', { name: 'Delete', exact: true })).toHaveCount(0);
      const actions = row.getByRole('button', { name: 'Ballot actions', exact: true });
      await expect(actions.locator('svg')).toBeVisible();
      const buttonBounds = await actions.boundingBox();
      const iconBounds = await actions.locator('svg').boundingBox();
      if (!buttonBounds || !iconBounds) throw new Error('Missing action icon bounds');
      expect(buttonBounds.x + buttonBounds.width / 2).toBeCloseTo(
        iconBounds.x + iconBounds.width / 2,
        1,
      );
      expect(buttonBounds.y + buttonBounds.height / 2).toBeCloseTo(
        iconBounds.y + iconBounds.height / 2,
        1,
      );
      await actions.click();
      await expect(page.getByRole('menuitem', { name: 'Delete', exact: true })).toBeVisible();
      await reviewScreenshot(page, {
        path: `/tmp/nfw-q064-ballot-menu-${info.project.name}.png`,
        fullPage: true,
        scale: 'css',
        animations: 'disabled',
      });
      await page.keyboard.press('Escape');
      await expect(page.getByRole('menuitem', { name: 'Delete', exact: true })).toHaveCount(0);
      await expect(actions).toBeFocused();
      await actions.click();
      await page.getByRole('menuitem', { name: 'Delete', exact: true }).click();
      await expect(page.getByText('Ballot deleted.', { exact: true })).toBeVisible();
      await reviewScreenshot(page, {
        path: `/tmp/nfw-q064-deleted-${info.project.name}.png`,
        fullPage: true,
        animations: 'disabled',
      });
      await page.getByRole('button', { name: 'Undo', exact: true }).click();
      await expect(page.locator(`#ballot-btn-${unlinked.id}`)).toBeVisible();
      await expect
        .poll(async () => (await pb.collection('ballots').getOne(unlinked.id))['deleted_at'])
        .toBe('');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
    } finally {
      await pb.collection('ballots').delete(teamBallot.id);
      await pb.collection('debates').delete(teamDebate.id);
      await pb.collection('speech_ballots').delete(speech.id);
      await pb.collection('ballots').delete(unlinked.id);
    }
  },
);

test('ballot table paginates, refreshes live changes, and recovers from failed loads', async ({
  page,
}) => {
  const pb = await database();
  const judge = await pb.collection('users').getFirstListItem('email = "judge@example.com"');
  const ballots: string[] = [];
  try {
    for (let i = 0; i < 22; i++) {
      const ballot = await pb
        .collection('ballots')
        .create({ judge: judge.id, debate: '', reason_for_decision: `Feedback ${i}` });
      ballots.push(ballot.id);
    }
    await signIn(page);
    await page.route('**/api/collections/ballots/records*', (route) =>
      route.fulfill({ status: 503, json: { message: 'Temporarily unavailable' } }),
    );
    await page.getByRole('radio', { name: 'Debate', exact: true }).click();
    await expect(page.getByRole('alert')).toContainText('Temporarily unavailable');
    await reviewScreenshot(page, {
      path: '/tmp/nfw-q064-error.png',
      fullPage: true,
      animations: 'disabled',
    });
    await page.unroute('**/api/collections/ballots/records*');
    await page.getByRole('button', { name: 'Try again', exact: true }).click();
    await expect(page.locator('[id^="ballot-btn-"]')).toHaveCount(20);
    const first = page.locator('[id^="ballot-btn-"]').first();
    const id = (await first.getAttribute('id'))?.replace('ballot-btn-', '') ?? '';
    await first.click();
    await pb.collection('ballots').update(id, { reason_for_decision: 'Updated feedback live' });
    await expect(page.getByText('Updated feedback live', { exact: true })).toBeVisible();
    const nav = page.getByRole('navigation', { name: 'Debate ballot pages' });
    await nav.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByText('Page 2', { exact: true })).toBeVisible();
    await expect(page.locator(`#ballot-btn-${id}`)).toHaveCount(0);
    await reviewScreenshot(page, {
      path: '/tmp/nfw-q064-page-two.png',
      fullPage: true,
      animations: 'disabled',
    });
    await nav.getByRole('button', { name: 'Previous', exact: true }).click();
    await expect(page.locator(`#ballot-btn-${id}`)).toBeVisible();
  } finally {
    for (const id of ballots) await pb.collection('ballots').delete(id);
  }
});
