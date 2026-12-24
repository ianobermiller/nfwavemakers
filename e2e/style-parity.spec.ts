import { test, expect } from './fixtures';
import { openAs } from './auth';
import PocketBase from 'pocketbase';
import { reviewScreenshot } from './screenshots';

// Capture baselines before migrating styles; never update them to accept a difference.
for (const colorScheme of ['dark', 'light'] as const) {
  test(`all screens retain their appearance in ${colorScheme} @mobile`, async ({ page }, info) => {
    test.setTimeout(180_000);
    page.setDefaultTimeout(15_000);
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await page.clock.setFixedTime(new Date('2026-12-24T12:00:00Z'));
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const capture = async (name: string) => {
      await page.waitForLoadState('networkidle');
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(Array.from(document.images, (image) => image.decode().catch(() => {})));
        window.scrollTo(0, 0);
        // Autofocus may scroll a Radix trigger while Floating UI is positioning its portal.
        let previous = '';
        let stableFrames = 0;
        for (let frame = 0; frame < 60 && stableFrames < 4; frame++) {
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
          const positions = Array.from(
            document.querySelectorAll(
              'header, [data-radix-popper-content-wrapper], [role="dialog"]',
            ),
            (element) => {
              const { x, y, width, height } = element.getBoundingClientRect();
              return [x, y, width, height];
            },
          );
          const current = JSON.stringify([window.scrollX, window.scrollY, positions]);
          stableFrames = current === previous ? stableFrames + 1 : 0;
          previous = current;
        }
      });
      await expect.soft(page).toHaveScreenshot(`${colorScheme}-${name}.png`, {
        fullPage: true,
        animations: 'disabled',
        maxDiffPixels: 0,
        threshold: 0,
        timeout: 10_000,
        mask: [page.getByText(/^Site built /)],
      });
      if (colorScheme === 'dark') {
        await reviewScreenshot(page, {
          path: info.outputPath(`${name}.png`),
          fullPage: true,
          animations: 'disabled',
          mask: [page.getByText(/^Site built /)],
        });
      }
    };
    const visit = async (path: string, name: string) => {
      await page.goto(path);
      await capture(name);
    };
    for (const [path, name] of [
      ['/', 'home'],
      ['/about', 'about'],
      ['/schedule', 'schedule'],
      ['/join', 'join'],
      ['/ballots', 'sign-in'],
      ['/lessons', 'lessons-sign-in'],
    ])
      await visit(path!, name!);
    await page.getByRole('button', { name: 'Use a password' }).click();
    await capture('password-sign-in');
    await page.goto('/about');
    await page.locator('details').first().locator('summary').click();
    await capture('about-faq-open');
    if (info.project.name === 'mobile') {
      const menu = page.getByRole('button', { name: 'Toggle navigation', exact: true });
      if (await menu.count()) {
        await menu.first().click();
        await capture('navigation-open');
      }
    }
    const admin = new PocketBase(process.env['POCKETBASE_TEST_URL']);
    await admin
      .collection('_superusers')
      .authWithPassword(process.env['PB_SUPERUSER_EMAIL']!, process.env['PB_SUPERUSER_PASSWORD']!);
    const users = await admin.collection('users').getFullList();
    const debate = process.env['E2E_DEBATE_ID']!;
    const ballot = process.env['E2E_BALLOT_ID']!;
    const lessons = await admin.collection('lessons').getFullList({ sort: 'number' });
    const lesson = lessons[0]!;
    await openAs(page, process.env['E2E_ADMIN_EMAIL']!, '/dashboard');
    await capture('admin-dashboard');
    for (const [path, name] of [
      ['/profile', 'profile'],
      ['/admin', 'admin-debates'],
      ['/admin/new', 'new-debate'],
      [`/admin/${debate}`, 'edit-debate'],
      ['/admin-ballots', 'admin-ballots'],
      ['/admin-users', 'admin-users'],
      ['/lessons', 'lessons'],
      ['/lessons/new', 'new-lesson'],
      [`/lessons/edit/${lesson.id}`, 'edit-lesson'],
      [`/lessons/${lesson['year']}/${lesson['number']}`, 'lesson'],
      ['/lessons/1900/999', 'missing-lesson'],
      [`/debate/${debate}`, 'debate'],
      [`/ballot/${ballot}`, 'ballot'],
      ['/judge/new', 'new-ballot'],
      ['/speech', 'speech-list'],
    ]) {
      await visit(path!, name!);
      if (name === 'profile') {
        await page
          .getByLabel('Upload profile photo', { exact: true })
          .setInputFiles('images/photo-12.webp');
        await expect(page.getByRole('dialog', { name: 'Adjust photo' })).toBeVisible();
        await capture('avatar-crop-dialog');
        await page.getByRole('button', { name: 'Cancel', exact: true }).click();
      }
      if (name === 'new-debate') {
        await page.getByRole('button', { name: 'Select judges…', exact: true }).click();
        await expect(page.getByRole('listbox', { name: 'Select judges' })).toBeVisible();
        await capture('judge-picker');
        await page.keyboard.press('Escape');
      }
      if (name === 'admin-ballots') {
        await page.getByRole('radio', { name: 'Debate', exact: true }).click();
        await expect(page.locator(`#ballot-btn-${ballot}`)).toBeVisible();
        await capture('admin-debate-ballots');
        await page.locator(`#ballot-btn-${ballot}`).click();
        await capture('admin-ballot-expanded');
      }
      if (name === 'new-ballot') {
        await page.locator('#speaker-aff1').fill('Alice');
        await page.getByRole('option', { name: 'Alice Student', exact: true }).click();
        await page
          .getByRole('radiogroup', { name: 'Delivery', exact: true })
          .first()
          .getByText('4', { exact: true })
          .click();
        await expect(page.getByRole('status', { name: 'Debate ballot save status' })).toHaveText(
          'Saved',
        );
        await capture('ballot-editor');
        await page.getByRole('button', { name: 'Speaker Guide', exact: true }).click();
        await expect(page.getByRole('dialog', { name: 'Speaker Point Guide' })).toBeVisible();
        await capture('speaker-guide');
        await page.getByRole('button', { name: 'Close guide', exact: true }).click();
      }
    }
    await page.getByRole('button', { name: 'Judge a speech', exact: true }).click();
    await capture('new-speech');
    await page.getByLabel('Speech event').selectOption('persuasive');
    await capture('speech-rubric');
    await page.getByRole('combobox', { name: 'Student', exact: true }).fill('Alice');
    await expect(page.locator('[role=option]').first()).toBeVisible();
    await capture('student-picker');
    await visit('/admin-users', 'users-before-dialog');
    await page.getByRole('button', { name: 'Create accounts', exact: true }).click();
    await capture('create-user-dialog');
    await page.getByRole('tab', { name: 'CSV bulk' }).click();
    await capture('bulk-create-dialog');
    await page.keyboard.press('Escape');
    await page.getByRole('radio', { name: 'Students', exact: true }).click();
    await capture('admin-users-students');
    await page
      .getByRole('button', { name: /Actions for/ })
      .first()
      .click();
    await capture('user-actions');
    await page.getByRole('menuitem', { name: 'Edit', exact: true }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await capture('edit-user-dialog');
    await page.keyboard.press('Escape');
    for (const role of ['parent', 'student'] as const) {
      await openAs(
        page,
        process.env[role === 'parent' ? 'E2E_JUDGE_EMAIL' : 'E2E_STUDENT_EMAIL']!,
        '/dashboard',
      );
      await capture(`${role}-dashboard`);
      await visit('/speech', `${role}-speech-list`);
      if (role === 'parent') {
        await page.goto(`/ballot/${ballot}`);
        await expect(
          page.getByText("You don't have access to this debate ballot.", { exact: true }),
        ).toHaveCount(0);
        await expect(page.getByRole('heading', { name: 'Affirmative', exact: true })).toBeVisible();
        await capture('submitted-ballot');
      } else {
        await page.goto(`/debate/${debate}`);
        await expect(page.getByText('Your scores', { exact: true }).first()).toBeVisible();
        await capture('debate-feedback');
      }
    }
    const judge = users.find((user) => user['email'] === process.env['E2E_JUDGE_EMAIL'])!;
    const student = users.find((user) => user['email'] === process.env['E2E_STUDENT_EMAIL'])!;
    const speech = await admin.collection('speech_ballots').create({
      judge: judge.id,
      speakers: [student.id],
      event: 'persuasive',
      date: '2026-12-24',
      title: 'Protecting our waterways',
      notes: 'Clear structure and persuasive evidence.',
      content: 4,
      organization: 4,
      vocal: 4,
      physical: 4,
      submitted_at: '2026-12-24 12:00:00.000Z',
    });
    await visit(`/speech/${speech.id}`, 'speech-feedback');
    const password = process.env['E2E_PASSWORD']!;
    for (const [name, values] of [
      ['profile-setup', { name: '', role: '' }],
      ['pending-access', { name: 'Pending Member', role: 'parent' }],
    ] as const) {
      const email = `${name}@parity.test`;
      await admin.collection('users').create({
        email,
        password,
        passwordConfirm: password,
        ...values,
        approved: false,
        verified: false,
      });
      await openAs(page, email, '/ballots');
      await capture(name);
    }
    expect(errors).toEqual([]);
  });
}
