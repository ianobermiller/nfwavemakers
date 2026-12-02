import { reviewScreenshot } from './screenshots';
import { test, expect } from './fixtures';
import PocketBase from 'pocketbase';

test(
  'parent uses last-resort entry, resumes a draft, and submits without a debate',
  { tag: '@mobile' },
  async ({ page }, testInfo) => {
    const db = new PocketBase(process.env['POCKETBASE_TEST_URL']);
    await db
      .collection('_superusers')
      .authWithPassword(
        process.env['PB_SUPERUSER_EMAIL'] ?? '',
        process.env['PB_SUPERUSER_PASSWORD'] ?? '',
      );
    const suffix = crypto.randomUUID();
    const password = 'standalone-test-password';
    const affName = `Avery ${suffix.slice(0, 6)} Smith`;
    const negName = `Noah ${suffix.slice(0, 6)} Chen`;
    const affPartner = `Alex ${suffix.slice(0, 6)} Rivers`;
    const negPartner = `Nora ${suffix.slice(0, 6)} Patel`;
    const records = [];
    let ballotId: string | undefined;
    let debateId: string | undefined;
    try {
      for (const [role, name] of [
        ['parent', 'Fallback Parent'],
        ['student', affName],
        ['student', negName],
        ['student', affPartner],
        ['student', negPartner],
      ]) {
        records.push(
          await db.collection('users').create({
            email: `${role}-${records.length}-${suffix}@example.com`,
            name,
            role,
            password,
            passwordConfirm: password,
            approved: true,
            verified: true,
          }),
        );
      }
      const parent = records[0]!;
      await page.emulateMedia({ colorScheme: 'dark' });
      await page.goto('/ballots');
      await page.getByRole('button', { name: 'Use a password' }).click();
      await page.locator('#email').fill(parent['email']);
      await page.locator('#password').fill(password);
      await page.getByRole('button', { name: 'Sign In', exact: true }).click();
      await expect(page.locator('#email')).toBeHidden();
      const notNow = page.getByRole('button', { name: 'Not now' });
      if (await notNow.isVisible()) await notNow.click();
      await page.goto('/dashboard');
      await expect(page.getByText('No debates assigned.', { exact: false })).toBeVisible();
      const entry = page.getByRole('button', {
        name: 'Add debate ballot without a scheduled debate',
      });
      await expect(entry).toBeHidden();
      const shot = async (state: string) => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await reviewScreenshot(page, {
          path: `/tmp/nfw-wfqn-${testInfo.project.name}-${state}.png`,
          fullPage: true,
        });
      };
      await shot('dashboard');
      await page.getByText('Can’t find your debate?', { exact: true }).click();
      await expect(page.getByText('As a last resort,', { exact: false })).toBeVisible();
      await shot('fallback');
      await entry.click();
      await expect(
        page.getByRole('heading', { name: 'Debate Ballot without a scheduled debate' }),
      ).toBeVisible();
      await expect(page.getByText('Last resort:', { exact: false })).toBeVisible();
      await expect(
        page.getByRole('button', { name: 'Submit Debate Ballot', exact: true }),
      ).toBeDisabled();
      await shot('form');
      for (const [seat, name] of [
        ['aff1', affName],
        ['neg1', negName],
        ['aff2', affPartner],
        ['neg2', negPartner],
      ]) {
        await page.locator(`#speaker-${seat}`).fill(name!);
        await page.getByRole('option', { name: name! }).click();
      }
      const guide = page.getByRole('dialog', { name: 'Speaker Point Guide' });
      const openCategory = async (category: string) => {
        await page.getByRole('button', { name: category, exact: true }).first().click();
        const heading = guide.getByRole('button', { name: category });
        await expect(heading).toHaveAttribute('aria-expanded', 'true');
        await expect(heading).toBeInViewport();
      };
      await openCategory('Evidence & Support');
      await reviewScreenshot(page, {
        path: `/tmp/ballots-z3aa-${testInfo.project.name}-opened.png`,
      });
      if (testInfo.project.name === 'mobile') {
        await guide.getByRole('button', { name: 'Close guide' }).click();
      }
      await openCategory('Conduct');
      await reviewScreenshot(page, {
        path: `/tmp/ballots-z3aa-${testInfo.project.name}-moved.png`,
      });
      if (testInfo.project.name !== 'mobile') {
        await guide.getByRole('button', { name: 'Conduct' }).click();
        await openCategory('Conduct');
      }
      await guide.getByRole('button', { name: 'Close guide' }).click();
      await openCategory('Conduct');
      await guide.getByRole('button', { name: 'Close guide' }).click();
      await page.getByText('Affirmative wins', { exact: true }).click();
      await page
        .getByPlaceholder('Reason for decision…')
        .fill('Standalone feedback survives reload.');
      await expect(page.getByLabel('Debate ballot save status')).toHaveText('Saved');
      await page.reload();
      await expect(page.getByPlaceholder('Reason for decision…')).toHaveValue(
        'Standalone feedback survives reload.',
      );
      await expect(page.locator('#speaker-aff1')).toHaveValue(affName);
      await expect(page.locator('#speaker-neg1')).toHaveValue(negName);
      for (const group of await page.getByRole('radiogroup').all()) {
        await group.locator('label').nth(3).click();
      }
      await page.getByRole('button', { name: 'Auto-rank by points' }).click();
      await expect(
        page.getByRole('button', { name: 'Submit Debate Ballot', exact: true }),
      ).toBeEnabled();
      await shot('ready');
      await page.getByRole('button', { name: 'Submit Debate Ballot', exact: true }).click();
      await expect(page).toHaveURL(/\/dashboard$/);
      const ballot = await db
        .collection('ballots')
        .getFirstListItem(
          db.filter('judge = {:judge} && submitted_at != ""', { judge: parent.id }),
        );
      ballotId = ballot.id;
      expect(ballot['debate']).toBe('');
      expect(ballot['reason_for_decision']).toBe('Standalone feedback survives reload.');
      await expect(page.locator(`[id="history-ballot-${ballot.id}"]`)).toBeVisible();
      const submittedCard = page.locator(`[id="history-ballot-${ballot.id}"]`);
      await expect(submittedCard).not.toContainText('Team Policy');
      await expect(submittedCard).toContainText('Judge: Fallback Parent');
      await expect(submittedCard).toContainText('Affirmative wins');
      for (const name of [affName, negName, affPartner, negPartner]) {
        await expect(submittedCard.getByTitle(name, { exact: false })).toBeVisible();
      }
      await page.reload();
      await expect(submittedCard.getByTitle(affPartner, { exact: false })).toBeVisible();
      await shot('submitted');
      await page.locator(`[id="history-ballot-${ballot.id}"]`).click();
      await expect(page.getByText('Standalone feedback survives reload.')).toBeVisible();
      await expect(page.getByRole('heading', { name: new RegExp(affName) })).toBeVisible();
      await shot('view');
      await page.goto('/judge/new');
      await expect(page.getByPlaceholder('Reason for decision…')).toHaveValue('');
      await expect(page.locator('#speaker-aff1')).toHaveValue('');
      const debate = await db.collection('debates').create({
        date: '2026-11-30',
        event: 'tp',
        room: 'Assigned Round',
        aff_team: [records[1]!.id],
        neg_team: [records[2]!.id],
        judges: [parent.id],
      });
      debateId = debate.id;
      await page.goto('/dashboard');
      await expect(page.locator(`[id="assigned-debate-${debate.id}"]`)).toBeVisible();
      await expect(entry).toBeHidden();
      await shot('assigned');
      await page.locator(`[id="assigned-debate-${debate.id}"]`).click();
      await expect(page.locator('#speaker-aff1')).toBeDisabled();
      await expect(page.getByText('Last resort:', { exact: false })).toBeHidden();
      const student = new PocketBase(process.env['POCKETBASE_TEST_URL']);
      await student.collection('users').authWithPassword(records[1]!['email'], password);
      await expect(
        student.collection('ballots').create({ judge: records[1]!.id }),
      ).rejects.toThrow();
    } finally {
      if (!ballotId && records[0]) {
        const drafts = await db
          .collection('ballots')
          .getFullList({ filter: db.filter('judge = {:judge}', { judge: records[0].id }) });
        for (const draft of drafts) await db.collection('ballots').delete(draft.id);
      }
      if (ballotId) await db.collection('ballots').delete(ballotId);
      if (debateId) await db.collection('debates').delete(debateId);
      for (const record of records) await db.collection('users').delete(record.id);
    }
  },
);
