import { reviewScreenshot } from './screenshots';
import { test, expect, type Page } from './fixtures';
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
    name = `${name} ${crypto.randomUUID().slice(0, 8)}`;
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
    return { record, client, name };
  }
  return {
    admin,
    judge: await account('parent', 'Speech Judge'),
    student: await account('student', 'Speech Student'),
    partner: await account('student', 'Duo Partner'),
    stranger: await account('parent', 'Other Judge'),
  };
}

async function enter(page: Page, client: PocketBase, path = '/speech') {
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
  if (process.env['E2E_SCREENSHOTS'] !== '1') return;
  await page.evaluate(() => window.scrollTo(0, 0));
  await reviewScreenshot(page, {
    path: `/private/tmp/nfw-yvwf-${project}-${name}.png`,
    fullPage: true,
  });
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
  await page.getByRole('combobox', { name: 'Student', exact: true }).fill(f.student.name);
  await page.getByRole('option', { name: f.student.name }).click();
  await page.getByLabel('Speech title or drawn topic').fill('Protecting our local waterways');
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
  await expect(page.getByText(/Ratings are optional/)).toBeVisible();
  await screenshot(page, 'unrated', info.project.name);
  await page.getByRole('button', { name: 'Submit speech ballot' }).click();
  await expect(page).toHaveURL(/\/speech$/);
  await expect(page.getByRole('button', { name: /Protecting our local waterways/ })).toBeVisible();
  await screenshot(page, 'history', info.project.name);
  const submitted = await f.student.client.collection('speech_ballots').getOne(id);
  expect(submitted['notes']).toContain('opening story');
  expect(submitted['duration']).toBe('');
  for (const key of ['content', 'organization', 'vocal', 'physical', 'impact']) {
    expect(submitted[key]).toBe(0);
  }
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
  await expect(studentPage.getByRole('button', { name: 'Judge a speech' })).toBeVisible();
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
  await page.getByRole('combobox', { name: 'Student 1', exact: true }).fill(f.student.name);
  await page.getByRole('option', { name: f.student.name }).click();
  await page.getByRole('combobox', { name: 'Student 2', exact: true }).fill(f.student.name);
  await expect(page.getByRole('option', { name: f.student.name })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Student 2', exact: true }).fill(f.partner.name);
  await page.getByRole('option', { name: f.partner.name }).click();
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
  await expect(page).toHaveURL(/\/speech$/);
  for (const student of [f.student, f.partner]) {
    const ballot = await student.client.collection('speech_ballots').getOne(id);
    expect(ballot['rank']).toBe(2);
    expect(ballot['speakers']).toHaveLength(2);
  }
});

test(
  'API rejects unauthorized writes and incomplete speech submissions',
  { tag: '@integration' },
  async () => {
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
        .update(ballot.id, { speakers: [f.judge.record.id] }),
    ).rejects.toMatchObject({ status: 400 });
    await expect(
      f.judge.client
        .collection('speech_ballots')
        .update(ballot.id, { submitted_at: new Date().toISOString(), duration: '6:99' }),
    ).rejects.toMatchObject({ status: 400 });
    const partial = await f.judge.client.collection('speech_ballots').update(ballot.id, {
      submitted_at: new Date().toISOString(),
      blocking: 0,
      duration: '',
    });
    expect(partial['blocking']).toBe(0);
    expect(partial['duration']).toBe('');
    expect(partial['characterization']).toBe(4);
    const anonymous = new PocketBase(process.env['POCKETBASE_TEST_URL']);
    await expect(anonymous.collection('speech_ballots').getOne(ballot.id)).rejects.toMatchObject({
      status: 404,
    });
    await f.admin.collection('users').update(f.stranger.record.id, { approved: false });
    await expect(
      f.stranger.client
        .collection('speech_ballots')
        .create({ ...base, judge: f.stranger.record.id }),
    ).rejects.toMatchObject({ status: 400 });
  },
);

test('student searches for a peer, saves a private draft, submits and shares final feedback', async ({
  page,
  browser,
}, info) => {
  const f = await fixture();
  await enter(page, f.student.client);
  await expect(page.getByRole('button', { name: 'Judge a speech', exact: true })).toBeVisible();
  await screenshot(page, 'student-dashboard', info.project.name);
  await page.getByRole('button', { name: 'Judge a speech', exact: true }).click();
  await page.getByLabel('Speech event').selectOption('impromptu');
  const picker = page.getByRole('combobox', { name: 'Student', exact: true });
  await picker.fill(f.student.name);
  await expect(page.getByRole('option', { name: f.student.name })).toHaveCount(0);
  await picker.fill(f.partner.name);
  await expect(page.getByRole('option', { name: f.partner.name })).toBeVisible();
  await screenshot(page, 'peer-search', info.project.name);
  await page.getByRole('option', { name: f.partner.name }).click();
  await page.getByLabel('Speech title or drawn topic').fill('Peer practice speech');
  await page.getByLabel('Speech time').fill('2:30');
  await page.getByLabel('Feedback', { exact: true }).fill('Clear examples. Pause between ideas.');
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
  await page.getByRole('button', { name: 'Save draft', exact: true }).click();
  await expect(page).toHaveURL(/\/speech\/[a-z0-9]{15}$/);
  const id = page.url().split('/').at(-1) ?? '';
  await expect(f.partner.client.collection('speech_ballots').getOne(id)).rejects.toMatchObject({
    status: 404,
  });
  await page.reload();
  await expect(picker).toHaveValue(f.partner.name);
  await screenshot(page, 'peer-draft', info.project.name);
  await expect(
    f.partner.client.collection('speech_ballots').update(id, { notes: 'Changed' }),
  ).rejects.toMatchObject({ status: 404 });
  await page.getByRole('button', { name: 'Submit speech ballot' }).click();
  await expect(page).toHaveURL(/\/speech$/);
  await expect(page.getByRole('button', { name: /Peer practice speech/ })).toBeVisible();
  const ballot = await f.partner.client.collection('speech_ballots').getOne(id);
  expect(ballot['judge']).toBe(f.student.record.id);
  expect(ballot['notes']).toBe('Clear examples. Pause between ideas.');
  await expect(
    f.student.client.collection('speech_ballots').update(id, { notes: 'Changed' }),
  ).rejects.toMatchObject({ status: 404 });
  await expect(f.student.client.collection('speech_ballots').delete(id)).rejects.toMatchObject({
    status: 404,
  });
  const context = await browser.newContext({
    colorScheme: 'dark',
    viewport: page.viewportSize() ?? { width: 1280, height: 720 },
  });
  const peerPage = await context.newPage();
  await enter(peerPage, f.partner.client);
  await peerPage.getByRole('button', { name: /Peer practice speech/ }).click();
  await expect(peerPage.getByText('Clear examples. Pause between ideas.')).toBeVisible();
  await expect(peerPage.getByText('Submitted speech ballots are final.')).toBeVisible();
  await screenshot(peerPage, 'peer-feedback', info.project.name);
  await context.close();
});

test(
  'student cannot judge themselves or a Duo including themselves, but can manage their own peer draft',
  { tag: '@integration' },
  async () => {
    const f = await fixture();
    const data = {
      judge: f.student.record.id,
      speakers: [f.partner.record.id],
      event: 'impromptu',
    };
    const draft = await f.student.client.collection('speech_ballots').create(data);
    await f.student.client.collection('speech_ballots').update(draft.id, { title: 'Peer draft' });
    await expect(
      f.student.client
        .collection('speech_ballots')
        .update(draft.id, { judge: f.partner.record.id }),
    ).rejects.toMatchObject({ status: 404 });
    for (const speakers of [[f.student.record.id], [f.student.record.id, f.partner.record.id]]) {
      await expect(
        f.student.client.collection('speech_ballots').create({ ...data, event: 'duo', speakers }),
      ).rejects.toMatchObject({ status: 400 });
      await expect(
        f.student.client.collection('speech_ballots').update(draft.id, { event: 'duo', speakers }),
      ).rejects.toMatchObject({ status: 400 });
    }
    await f.student.client.collection('speech_ballots').delete(draft.id);
    await expect(
      f.student.client.collection('speech_ballots').getOne(draft.id),
    ).rejects.toMatchObject({ status: 404 });
    for (const restriction of [
      { approved: false },
      { approved: true, archived: true },
      { archived: false, verified: false },
    ]) {
      await f.admin.collection('users').update(f.student.record.id, restriction);
      await expect(
        f.student.client.collection('speech_ballots').create(data),
      ).rejects.toMatchObject({
        status: 400,
      });
    }
  },
);

test('admin My Judging shows only own speeches while Ballots shows every judge', async ({
  page,
}, info) => {
  const f = await fixture();
  await f.admin.collection('users').update(f.judge.record.id, { role: 'admin' });
  await f.judge.client.collection('users').authRefresh();
  const suffix = crypto.randomUUID().slice(0, 8);
  const ownTitle = `My speech ${suffix}`;
  const otherTitle = `Other judge speech ${suffix}`;
  const draftTitle = `Other judge draft ${suffix}`;
  for (const [judge, title, submitted] of [
    [f.judge, ownTitle, true],
    [f.stranger, otherTitle, true],
    [f.stranger, draftTitle, false],
  ] as const) {
    await judge.client.collection('speech_ballots').create({
      judge: judge.record.id,
      speakers: [f.student.record.id],
      title,
      event: 'impromptu',
      date: '2026-12-01',
      notes: 'Clear examples and a strong conclusion.',
      submitted_at: submitted ? new Date().toISOString() : '',
    });
  }
  await enter(page, f.judge.client);
  const speeches = page.getByRole('region', { name: 'Speech Ballots', exact: true });
  await expect(speeches.getByRole('button', { name: new RegExp(ownTitle) })).toBeVisible();
  await expect(speeches.getByRole('button', { name: new RegExp(otherTitle) })).toHaveCount(0);
  await expect(speeches.getByRole('button', { name: new RegExp(draftTitle) })).toHaveCount(0);
  await reviewScreenshot(page, {
    path: `/private/tmp/nfw-poge-${info.project.name}-my-judging.png`,
    fullPage: true,
  });
  await page.goto('/admin-ballots');
  await expect(speeches.getByRole('button', { name: new RegExp(ownTitle) })).toBeVisible();
  await expect(speeches.getByRole('button', { name: new RegExp(otherTitle) })).toBeVisible();
  await expect(speeches.getByRole('button', { name: new RegExp(draftTitle) })).toBeVisible();
  await reviewScreenshot(page, {
    path: `/private/tmp/nfw-poge-${info.project.name}-all-ballots.png`,
    fullPage: true,
  });
  await speeches.getByRole('button', { name: new RegExp(otherTitle) }).click();
  await expect(page.getByText('Clear examples and a strong conclusion.')).toBeVisible();
  await page.goto('/speech');
  await expect(speeches.getByRole('button', { name: new RegExp(ownTitle) })).toBeVisible();
  await expect(speeches.getByRole('button', { name: new RegExp(otherTitle) })).toHaveCount(0);
});
