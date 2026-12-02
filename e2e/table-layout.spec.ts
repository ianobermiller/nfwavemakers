import { test, expect } from './fixtures';
import PocketBase from 'pocketbase';

test.beforeEach(async ({ page }) => {
  await page.addLocatorHandler(
    page.getByRole('dialog', { name: 'Sign in faster next time' }),
    async () => {
      await page.getByRole('button', { name: 'Not now', exact: true }).click();
    },
  );
});

test(
  'list tables fit the viewport and retain expandable ballot details',
  { tag: '@mobile' },
  async ({ page }, info) => {
    const pb = new PocketBase(process.env['POCKETBASE_TEST_URL']);
    pb.autoCancellation(false);
    await pb
      .collection('_superusers')
      .authWithPassword(
        process.env['PB_SUPERUSER_EMAIL'] ?? '',
        process.env['PB_SUPERUSER_PASSWORD'] ?? '',
      );
    const suffix = crypto.randomUUID().slice(0, 6);
    const people = [];
    const debates = [];
    const speechIds: string[] = [];
    const ballotIds: string[] = [];
    for (const name of ['Maya Chen', 'Oliver Brooks', 'Sofia Martinez', 'Ethan Williams']) {
      people.push(
        await pb.collection('users').create({
          name,
          email: `${name.toLowerCase().replace(' ', '.')}.${suffix}@example.com`,
          password: 'table-preview-password',
          passwordConfirm: 'table-preview-password',
          role: 'student',
          approved: true,
          verified: true,
          category: 'tp',
        }),
      );
    }
    const judge = await pb.collection('users').getFirstListItem('email="judge@example.com"');
    const admin = await pb.collection('users').getFirstListItem('email="admin@example.com"');
    const student = await pb.collection('users').getFirstListItem('email="student@example.com"');
    const speech = await pb.collection('speech_ballots').create({
      judge: judge.id,
      speakers: [student.id],
      title: 'The power of a good question',
      event: 'open',
      date: '2026-12-01',
      duration: '6:20',
      notes: 'Clear and engaging.',
      content: 4,
      organization: 4,
      characterization: 4,
      blocking: 4,
      impact: 4,
      submitted_at: '2026-12-01 12:00:00.000Z',
    });
    speechIds.push(speech.id);
    const stranded = await pb
      .collection('ballots')
      .create({ judge: judge.id, debate: '', submitted_at: '2026-12-01 12:00:00.000Z' });
    try {
      for (const [index, title] of [
        'Privacy and public safety',
        'The future of renewable energy',
        'Federal education policy',
      ].entries()) {
        debates.push(
          await pb.collection('debates').create({
            date: `2030-12-0${3 - index}`,
            room: `Room ${index + 1}`,
            event: 'tp',
            resolution: title,
            aff_team: people.slice(0, 2).map((p) => p.id),
            neg_team: people.slice(2).map((p) => p.id),
            judges: [judge.id, admin.id],
          }),
        );
      }
      for (const [index, submittedJudge] of [judge.id, admin.id].entries()) {
        const debate = debates[index];
        if (!debate) throw new Error('Missing fixture debate');
        for (const person of [judge, admin]) {
          const ballot = await pb.collection('ballots').create({
            debate: debate.id,
            judge: person.id,
            submitted_at: person.id === submittedJudge ? '2026-12-01 12:00:00.000Z' : '',
          });
          ballotIds.push(ballot.id);
        }
      }
      const third = debates[2];
      if (!third) throw new Error('Missing fixture debate');
      const deleted = await pb.collection('ballots').create({
        debate: third.id,
        judge: judge.id,
        submitted_at: '2026-12-01 12:00:00.000Z',
        deleted_at: '2026-12-01 13:00:00.000Z',
      });
      ballotIds.push(deleted.id);
      const anonymous = new PocketBase(process.env['POCKETBASE_TEST_URL']);
      await expect(
        anonymous.collection('debate_judge_status').getOne(third.id),
      ).rejects.toMatchObject({ status: 404 });
      await page.goto('/admin');
      await page.getByRole('button', { name: 'Use a password' }).click();
      await page.locator('#email').fill(process.env['E2E_ADMIN_EMAIL'] ?? '');
      await page.locator('#password').fill(process.env['E2E_PASSWORD'] ?? '');
      await page.getByRole('button', { name: 'Sign In', exact: true }).click();
      await page.locator('#email').waitFor({ state: 'hidden' });
      const shot = async (name: string) => {
        await expect(page.getByRole('table').first()).toBeVisible();
        await expect(page.getByRole('status')).toHaveCount(0);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        ).toBe(true);
        for (const table of await page.getByRole('table').all()) {
          const bounds = await table.boundingBox();
          expect(bounds?.x).toBeGreaterThanOrEqual(0);
          expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(
            page.viewportSize()?.width ?? 0,
          );
        }
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({
          path: `/tmp/nfw-ada2-${info.project.name}-${name}.png`,
          fullPage: true,
          scale: 'css',
          animations: 'disabled',
        });
      };
      await page.goto('/admin');
      await expect(page.locator('[id^="manage-debate-"]').first()).toBeVisible();
      await expect(page.getByRole('columnheader', { name: 'Status', exact: true })).toHaveCount(0);
      const firstDebate = debates[0];
      const secondDebate = debates[1];
      const submittedBallot = ballotIds[0];
      if (!firstDebate || !secondDebate || !submittedBallot)
        throw new Error('Missing mixed-status fixtures');
      const firstRow = page.locator(`[id="manage-debate-${firstDebate.id}"]`);
      const secondRow = page.locator(`[id="manage-debate-${secondDebate.id}"]`);
      await expect(
        firstRow.getByRole('img', { name: 'Bob Judge: Submitted', exact: true }),
      ).toBeVisible();
      await expect(
        firstRow.getByRole('img', { name: 'Carol Admin: Not submitted', exact: true }),
      ).toBeVisible();
      await expect(
        secondRow.getByRole('img', { name: 'Bob Judge: Not submitted', exact: true }),
      ).toBeVisible();
      await expect(
        secondRow.getByRole('img', { name: 'Carol Admin: Submitted', exact: true }),
      ).toBeVisible();
      await expect(
        page
          .locator(`[id="manage-debate-${third.id}"]`)
          .getByRole('img', { name: 'Bob Judge: Not submitted', exact: true }),
      ).toBeVisible();
      await pb.collection('ballots').update(submittedBallot, { submitted_at: '' });
      await expect(
        firstRow.getByRole('img', { name: 'Bob Judge: Not submitted', exact: true }),
      ).toBeVisible();
      await pb
        .collection('ballots')
        .update(submittedBallot, { submitted_at: '2026-12-01 12:00:00.000Z' });
      await expect(
        firstRow.getByRole('img', { name: 'Bob Judge: Submitted', exact: true }),
      ).toBeVisible();
      await shot('debates');
      const aff = firstRow.getByTitle('Maya Chen / Oliver Brooks', { exact: true });
      const neg = firstRow.getByTitle('Sofia Martinez / Ethan Williams', { exact: true });
      expect((await aff.boundingBox())?.y).toBe((await neg.boundingBox())?.y);

      await page
        .locator('[id^="manage-debate-"]')
        .first()
        .getByRole('button', { name: 'Debate actions' })
        .click();
      await expect(page.getByRole('menuitem', { name: 'Edit', exact: true })).toBeVisible();
      await page.keyboard.press('Escape');
      await page.goto('/admin-ballots');
      await expect(page.locator('[id^="debate-btn-"]').first()).toBeVisible();
      const speechTable = page.getByRole('table', { name: 'Speech ballots', exact: true });
      const debateTable = page.getByRole('table', { name: 'Debates and ballots', exact: true });
      await expect(debateTable).not.toContainText('Team Policy');
      const expectAlignedColumns = async () => {
        const debateDate = await debateTable
          .getByRole('columnheader', { name: 'Date / Room', exact: true })
          .boundingBox();
        const speechDate = await speechTable
          .getByRole('columnheader', { name: 'Date', exact: true })
          .boundingBox();
        const debateJudge = await debateTable
          .getByRole('columnheader', { name: 'Judges', exact: true })
          .boundingBox();
        const speechJudge = await speechTable
          .getByRole('columnheader', { name: 'Judge', exact: true })
          .boundingBox();
        expect(speechDate?.x).toBe(debateDate?.x);
        expect(speechJudge?.x).toBe(debateJudge?.x);
      };
      if (!info.project.use.isMobile) await expectAlignedColumns();
      await shot('ballots');
      if (!info.project.use.isMobile) {
        const viewport = page.viewportSize();
        await page.setViewportSize({ width: 640, height: 900 });
        await expectAlignedColumns();
        await expect(
          speechTable.getByRole('img', { name: 'Bob Judge: Submitted', exact: true }),
        ).toBeVisible();
        await shot('ballots-tablet');
        if (viewport) await page.setViewportSize(viewport);
      }

      const row = page.locator(`#debate-btn-${process.env['E2E_DEBATE_ID']}`);
      const loadMore = page.getByRole('button', { name: 'Load more', exact: true });
      while (!(await row.count()) && (await loadMore.isVisible())) await loadMore.click();
      await row.focus();
      await page.keyboard.press('Enter');
      await expect(row).toHaveAttribute('aria-expanded', 'true');
      await expect(
        page.locator(`[id="debate-panel-${process.env['E2E_DEBATE_ID']}"]`),
      ).toBeVisible();
      await shot('ballots-expanded');
      await page.getByRole('button', { name: 'By Student', exact: true }).click();
      await expect(page.locator('[id^="student-btn-"]').first()).toBeVisible();
      await shot('ballots-by-student');
      await page.locator('[id^="student-btn-"]').first().click();
      await expect(page.locator('[id^="student-panel-"]')).toBeVisible();
      await shot('student-expanded');
      await page.getByRole('button', { name: 'Stranded', exact: true }).click();
      await expect(page.getByRole('table', { name: 'Stranded ballots' })).toContainText(
        'Bob Judge',
      );
      await shot('stranded');

      await page.goto('/admin-users');
      await page.getByRole('radio', { name: 'Students', exact: true }).click();
      await expect(page.getByRole('table', { name: 'Users', exact: true })).toContainText(
        'Maya Chen',
      );
      await shot('users');
      if (info.project.use.isMobile) {
        const viewport = page.viewportSize();
        await page.setViewportSize({ width: 320, height: 800 });
        await shot('users-320');
        if (viewport) await page.setViewportSize(viewport);
      }
      for (const [email, name] of [
        [process.env['E2E_JUDGE_EMAIL'] ?? '', 'judge-dashboard'],
        [process.env['E2E_STUDENT_EMAIL'] ?? '', 'student-dashboard'],
      ]) {
        await page.evaluate(() => localStorage.clear());
        await page.goto('/dashboard');
        await page.getByRole('button', { name: 'Use a password' }).click();
        await page.locator('#email').fill(email ?? '');
        await page.locator('#password').fill(process.env['E2E_PASSWORD'] ?? '');
        await page.getByRole('button', { name: 'Sign In', exact: true }).click();
        await page.locator('#email').waitFor({ state: 'hidden' });
        await expect(page.getByRole('table').first()).toBeVisible();
        await shot(name ?? 'dashboard');
      }
    } finally {
      for (const id of ballotIds) await pb.collection('ballots').delete(id);
      await pb.collection('ballots').delete(stranded.id);
      for (const id of speechIds) await pb.collection('speech_ballots').delete(id);
      for (const debate of debates) await pb.collection('debates').delete(debate.id);
      for (const person of people) await pb.collection('users').delete(person.id);
    }
  },
);
