import { test, expect, type Page } from '@playwright/test';
import PocketBase from 'pocketbase';

async function fixture() {
  const admin = new PocketBase(process.env['POCKETBASE_TEST_URL']);
  await admin
    .collection('_superusers')
    .authWithPassword(
      process.env['PB_SUPERUSER_EMAIL'] ?? '',
      process.env['PB_SUPERUSER_PASSWORD'] ?? '',
    );
  const password = 'speech-test-password';
  async function account(role: string, name: string) {
    const email = `speech-${crypto.randomUUID()}@example.com`;
    const record = await admin.collection('users').create({
      email,
      name,
      role,
      category: role === 'student' ? 'speech' : '',
      approved: true,
      verified: true,
      password,
      passwordConfirm: password,
    });
    const client = new PocketBase(process.env['POCKETBASE_TEST_URL']);
    await client.collection('users').authWithPassword(email, password);
    return { record, client };
  }
  return {
    admin,
    judge: await account('parent', 'Speech Judge'),
    student: await account('student', 'Speech Student'),
    partner: await account('student', 'Duo Partner'),
    stranger: await account('parent', 'Other Judge'),
  };
}

async function enter(page: Page, client: PocketBase, path = '/ballots') {
  await page.addInitScript(
    ({ token, record }) => {
      localStorage.setItem('pocketbase_auth', JSON.stringify({ token, record }));
    },
    { token: client.authStore.token, record: client.authStore.record },
  );
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(path);
  const notNow = page.getByRole('button', { name: 'Not now' });
  if (await notNow.isVisible()) await notNow.click();
}

async function screenshot(page: Page, name: string, project: string) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `/private/tmp/nfw-j2h0-${project}-${name}.png`, fullPage: true });
}

test('judge starts a blank speech, recovers and saves a draft, submits, and student reads feedback', async ({
  page,
  browser,
}, info) => {
  const f = await fixture();
  await enter(page, f.judge.client);
  await page.getByRole('button', { name: 'Judge a speech', exact: true }).click();
  await expect(page.getByLabel('Speech event')).toHaveValue('');
  for (const name of ['Speech event', 'Speech date', 'Speech title or drawn topic', 'Feedback']) {
    await expect(page.getByLabel(name, { exact: false })).toHaveCSS('font-weight', '400');
  }
  await expect(page.locator('label').filter({ has: page.getByLabel('Speech date') })).toHaveCSS(
    'font-weight',
    '600',
  );
  await screenshot(page, 'blank', info.project.name);
  await page.getByRole('button', { name: 'Submit speech ballot' }).click();
  await expect(page.getByRole('alert')).toContainText('Choose a speech event');
  await page.getByLabel('Speech event').selectOption('persuasive');
  await page
    .getByRole('combobox', { name: 'Student', exact: true })
    .selectOption(f.student.record.id);
  await page.getByLabel('Speech title or drawn topic').fill('Protecting our local waterways');
  await page.getByLabel('Speech time').fill('6:30');
  await page
    .getByLabel('Feedback', { exact: true })
    .fill(
      'Your opening story drew me in. Pause after each main point so your evidence has time to land.',
    );
  await page.reload();
  await expect(page.getByLabel('Speech title or drawn topic')).toHaveValue(
    'Protecting our local waterways',
  );
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await expect(page).toHaveURL(/\/speech\/[a-z0-9]{15}$/);
  const id = page.url().split('/').at(-1) ?? '';
  await expect(f.student.client.collection('speech_ballots').getOne(id)).rejects.toMatchObject({
    status: 404,
  });
  await page.reload();
  await expect(page.getByLabel('Speech event')).toHaveValue('persuasive');
  await page.getByRole('button', { name: 'Submit speech ballot' }).click();
  await expect(page.getByRole('alert')).toContainText('Score all five');
  await screenshot(page, 'validation', info.project.name);
  for (const category of [
    'Content',
    'Organization & Citations',
    'Vocal Delivery',
    'Physical Delivery',
    'Impact',
  ]) {
    await page
      .getByRole('group', { name: category, exact: true })
      .getByRole('radio')
      .nth(3)
      .check();
  }
  await screenshot(page, 'platform', info.project.name);
  await page.getByRole('button', { name: 'Submit speech ballot' }).click();
  await expect(page).toHaveURL(/\/ballots$/);
  await expect(page.getByRole('button', { name: /Protecting our local waterways/ })).toBeVisible();
  await screenshot(page, 'history', info.project.name);
  const submitted = await f.student.client.collection('speech_ballots').getOne(id);
  expect(submitted['notes']).toContain('opening story');
  await expect(
    f.judge.client.collection('speech_ballots').update(id, { notes: 'Changed' }),
  ).rejects.toMatchObject({ status: 404 });
  await expect(f.stranger.client.collection('speech_ballots').getOne(id)).rejects.toMatchObject({
    status: 404,
  });
  const context = await browser.newContext({
    colorScheme: 'dark',
    viewport: page.viewportSize() ?? { width: 1280, height: 720 },
  });
  const studentPage = await context.newPage();
  await enter(studentPage, f.student.client);
  await expect(studentPage.getByRole('button', { name: 'Judge a speech' })).toHaveCount(0);
  await studentPage.getByRole('button', { name: /Protecting our local waterways/ }).click();
  await expect(studentPage.getByText('Submitted speech ballots are final.')).toBeVisible();
  await expect(studentPage.getByText(/Your opening story drew me in/)).toBeVisible();
  await screenshot(studentPage, 'feedback', info.project.name);
  await context.close();
});

test('Duo uses interpretation criteria, resets event scores, and shares feedback with both students', async ({
  page,
}, info) => {
  const f = await fixture();
  await enter(page, f.judge.client, '/speech/new');
  await page.getByLabel('Speech event').selectOption('informative');
  await page.getByRole('group', { name: 'Content', exact: true }).getByRole('radio').nth(4).check();
  await page.getByLabel('Speech event').selectOption('duo');
  await expect(
    page.getByRole('group', { name: 'Content', exact: true }).getByRole('radio').nth(4),
  ).not.toBeChecked();
  await expect(page.getByRole('group', { name: 'Vocal Delivery', exact: true })).toHaveCount(0);
  await page
    .getByRole('combobox', { name: 'Student 1', exact: true })
    .selectOption(f.student.record.id);
  await expect(
    page
      .getByRole('combobox', { name: 'Student 2', exact: true })
      .locator(`option[value="${f.student.record.id}"]`),
  ).toHaveAttribute('disabled');
  await page
    .getByRole('combobox', { name: 'Student 2', exact: true })
    .selectOption(f.partner.record.id);
  await page.getByLabel('Speech time').fill('9:45');
  await page
    .getByLabel('Feedback', { exact: true })
    .fill('Clear character voices. Make the scene transitions more distinct.');
  for (const category of [
    'Content',
    'Organization & Citations',
    'Characterization',
    'Blocking',
    'Impact',
  ]) {
    await page
      .getByRole('group', { name: category, exact: true })
      .getByRole('radio')
      .nth(2)
      .check();
  }
  await page.getByLabel('Rank', { exact: false }).selectOption('2');
  await screenshot(page, 'duo', info.project.name);
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await expect(page).toHaveURL(/\/speech\/[a-z0-9]{15}$/);
  const id = page.url().split('/').at(-1) ?? '';
  await page.getByRole('button', { name: 'Submit speech ballot' }).click();
  await expect(page).toHaveURL(/\/ballots$/);
  for (const student of [f.student, f.partner]) {
    const ballot = await student.client.collection('speech_ballots').getOne(id);
    expect(ballot['rank']).toBe(2);
    expect(ballot['speakers']).toHaveLength(2);
  }
});

test('API rejects unauthorized writes and incomplete speech submissions', async () => {
  const f = await fixture();
  const base = {
    judge: f.judge.record.id,
    speakers: [f.student.record.id],
    event: 'open',
    date: '2026-11-30',
    duration: '6:20',
    notes: 'Good characterization',
    content: 4,
    organization: 4,
    characterization: 4,
    blocking: 4,
    impact: 4,
  };
  const ballot = await f.judge.client.collection('speech_ballots').create(base);
  await expect(
    f.stranger.client.collection('speech_ballots').update(ballot.id, { notes: 'Changed' }),
  ).rejects.toMatchObject({ status: 404 });
  await expect(
    f.student.client.collection('speech_ballots').create({ ...base, judge: f.student.record.id }),
  ).rejects.toMatchObject({ status: 400 });
  await expect(
    f.judge.client.collection('speech_ballots').create({ ...base, judge: f.stranger.record.id }),
  ).rejects.toMatchObject({ status: 400 });
  await expect(
    f.judge.client
      .collection('speech_ballots')
      .update(ballot.id, { submitted_at: new Date().toISOString(), blocking: 0 }),
  ).rejects.toMatchObject({ status: 400 });
  await expect(
    f.judge.client
      .collection('speech_ballots')
      .update(ballot.id, { speakers: [f.judge.record.id] }),
  ).rejects.toMatchObject({ status: 400 });
  await expect(
    f.judge.client
      .collection('speech_ballots')
      .update(ballot.id, { submitted_at: new Date().toISOString(), duration: '6:99' }),
  ).rejects.toMatchObject({ status: 400 });
  const anonymous = new PocketBase(process.env['POCKETBASE_TEST_URL']);
  await expect(anonymous.collection('speech_ballots').getOne(ballot.id)).rejects.toMatchObject({
    status: 404,
  });
  await f.admin.collection('users').update(f.stranger.record.id, { approved: false });
  await expect(
    f.stranger.client.collection('speech_ballots').create({ ...base, judge: f.stranger.record.id }),
  ).rejects.toMatchObject({ status: 400 });
});
