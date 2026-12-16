import { reviewScreenshot } from './screenshots';
import { poll, test as base, expect, type Page, type APIRequestContext } from './fixtures';
import PocketBase from 'pocketbase';
import { z } from 'zod';

const messagesSchema = z.array(z.object({ to: z.array(z.string()), data: z.string() }));
const password = 'notification-test-password';

async function fixture() {
  const admin = new PocketBase(process.env['POCKETBASE_TEST_URL']);
  admin.autoCancellation(false);
  await admin
    .collection('_superusers')
    .authWithPassword(
      process.env['PB_SUPERUSER_EMAIL'] ?? '',
      process.env['PB_SUPERUSER_PASSWORD'] ?? '',
    );
  async function user(role: 'parent' | 'student', name: string) {
    return admin.collection('users').create({
      email: `notification-${crypto.randomUUID()}@example.com`,
      name,
      role,
      category: role === 'student' ? 'tp' : '',
      approved: true,
      verified: true,
      password,
      passwordConfirm: password,
    });
  }
  const judge = await user('parent', 'Jordan Judge');
  const secondJudge = await user('parent', 'Taylor Judge');
  const alice = await user('student', 'Alice Speaker');
  const bob = await user('student', 'Bob Speaker');
  const debate = await admin.collection('debates').create({
    date: '2026-12-01',
    room: 'Room <One>',
    event: 'ld',
    aff_team: [alice.id],
    neg_team: [bob.id],
    judges: [],
  });
  return { admin, judge, secondJudge, alice, bob, debate };
}

const test = base.extend<{ f: Awaited<ReturnType<typeof fixture>> }>({
  // oxlint-disable-next-line no-empty-pattern -- Playwright requires a destructured dependency argument.
  f: async ({}, run) => {
    const f = await fixture();

    await run(f);
  },
});

async function mail(request: APIRequestContext, email: string) {
  const response = await request.get(
    `${process.env['MAIL_TEST_URL']}/messages?to=${encodeURIComponent(email)}`,
  );
  return messagesSchema.parse(await response.json()).map((message) => ({
    ...message,
    // PocketBase's real SMTP client encodes MIME bodies as quoted printable.
    data: Buffer.from(
      message.data
        .replace(/=\r\n/g, '')
        .replace(/=([0-9A-F]{2})/g, (_, hex: string) =>
          String.fromCharCode(Number.parseInt(hex, 16)),
        ),
      'binary',
    ).toString('utf8'),
  }));
}

async function flush(f: Awaited<ReturnType<typeof fixture>>) {
  const filter = f.admin.filter(
    'completed_at = "" && next_attempt <= @now && ' +
      '(recipient = {:judge} || recipient = {:other} || recipient = {:alice} || recipient = {:bob})',
    { judge: f.judge.id, other: f.secondJudge.id, alice: f.alice.id, bob: f.bob.id },
  );
  await poll(async () => {
    // Drain immediate jobs, then advance to this fixture's next digest cutoff.
    await f.admin.send('/api/e2e/flush-notifications', { method: 'POST' });
    const digests = await f.admin.collection('ballot_notifications').getFullList({
      filter: f.admin.filter(
        'kind = "digest" && completed_at = "" && (recipient = {:alice} || recipient = {:bob})',
        { alice: f.alice['email'], bob: f.bob['email'] },
      ),
      sort: '-source',
    });
    if (digests[0])
      await f.admin.send('/api/e2e/flush-notifications', {
        method: 'POST',
        query: { at: digests[0]['source'] },
      });
    return (await f.admin.collection('ballot_notifications').getFullList({ filter })).length;
  }).toBe(0);
}

function link(data: string, action: string): string {
  const result = new RegExp(`<a href="([^"]+)">${action}</a>`).exec(data)?.[1];
  if (!result) throw new Error(`Missing ${action} email link: ${data}`);
  expect(result).toMatch(new RegExp(`^${process.env['APP_TEST_URL']}`));
  return result;
}

async function screenshot(page: Page, state: string, project: string) {
  await reviewScreenshot(page, {
    path: `/tmp/nfw-uhed-${state}-${project}.png`,
    fullPage: true,
    scale: 'css',
  });
}

async function emailScreenshot(page: Page, data: string, state: string, project: string) {
  const html = data.match(/<p>Hi [\s\S]*?account to continue\.<\/p>/)?.[0];
  if (!html) throw new Error('Missing notification HTML');
  if (process.env['E2E_SCREENSHOTS'] !== '1') return;
  const preview = await page.context().newPage();
  await preview.setContent(`<meta name="color-scheme" content="dark">${html}`);
  await reviewScreenshot(preview.locator('body'), {
    path: `/tmp/nfw-uhed-${state}-${project}.png`,
    scale: 'css',
  });
  await preview.close();
}

async function passwordSignIn(page: Page, email: string) {
  await page.getByRole('button', { name: 'Use a password' }).click();
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Sign In', exact: true }).click();
  await expect(page.locator('#email')).toBeHidden();
}

async function prepareNotificationPage(page: Page) {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addLocatorHandler(
    page.getByRole('dialog', { name: 'Sign in faster next time' }),
    async () => {
      await page.getByRole('button', { name: 'Not now', exact: true }).click();
    },
  );
  await page.addInitScript(() => {
    PublicKeyCredential.isConditionalMediationAvailable = async () => false;
  });
}

test('judge assignment emails contain working links, notify only additions, and retry SMTP failures', async ({
  page,
  request,
  f,
}, info) => {
  await prepareNotificationPage(page);
  await f.admin.collection('debates').update(f.debate.id, { judges: [f.judge.id] });
  await flush(f);
  await poll(async () => (await mail(request, f.judge['email'])).length).toBe(1);
  const assignment = (await mail(request, f.judge['email']))[0]!;
  await emailScreenshot(page, assignment.data, 'assignment-email', info.project.name);
  expect(assignment.data).toContain('Room &lt;One&gt;');
  const url = link(assignment.data, 'Judge this round');
  expect(new URL(url).pathname).toBe(`/judge/${f.debate.id}`);
  await page.goto(url);
  await expect(page.getByRole('heading', { name: 'Sign in or create account' })).toBeVisible();
  await expect(page).toHaveURL(url);
  await page.reload();
  await screenshot(page, 'judge-sign-in', info.project.name);
  await passwordSignIn(page, f.judge['email']);
  await expect(page.getByPlaceholder('Reason for decision…')).toBeVisible();
  await expect(page).toHaveURL(url);
  await page.reload();
  await expect(page.getByPlaceholder('Reason for decision…')).toBeVisible();
  await screenshot(page, 'judge-round', info.project.name);

  // Ordinary round edits don't email existing judges. Only the new judge is queued.
  await f.admin.collection('debates').update(f.debate.id, {
    room: 'Room Two',
    judges: [f.judge.id, f.secondJudge.id],
  });
  await request.post(
    `${process.env['MAIL_TEST_URL']}/fail-next?to=${encodeURIComponent(f.secondJudge['email'])}`,
  );
  await flush(f);
  const failed = await f.admin
    .collection('ballot_notifications')
    .getFirstListItem(f.admin.filter('recipient = {:id}', { id: f.secondJudge.id }));
  await poll(
    async () => (await f.admin.collection('ballot_notifications').getOne(failed.id))['last_error'],
  ).toContain('451');
  expect((await mail(request, f.judge['email'])).length).toBe(1);
  expect((await mail(request, f.secondJudge['email'])).length).toBe(0);
  await f.admin
    .collection('ballot_notifications')
    .update(failed.id, { next_attempt: '2020-01-01 00:00:00Z' });
  await Promise.all([flush(f), flush(f)]);
  await poll(async () => (await mail(request, f.secondJudge['email'])).length).toBe(1);
  await f.admin.collection('debates').update(f.debate.id, { room: 'Room Three' });
  await flush(f);
  expect((await mail(request, f.judge['email'])).length).toBe(1);
  expect((await mail(request, f.secondJudge['email'])).length).toBe(1);

  // Removed assignments are suppressed; adding the judge again sends a fresh assignment.
  await f.admin.collection('debates').update(f.debate.id, { judges: [] });
  await f.admin.collection('debates').update(f.debate.id, { judges: [f.judge.id] });
  await f.admin.collection('debates').update(f.debate.id, { judges: [] });
  await flush(f);
  expect((await mail(request, f.judge['email'])).length).toBe(1);
  await f.admin.collection('debates').update(f.debate.id, { judges: [f.judge.id] });
  await flush(f);
  await poll(async () => (await mail(request, f.judge['email'])).length).toBe(2);

  const member = new PocketBase(f.admin.baseURL);
  await member.collection('users').authWithPassword(f.judge['email'], password);
  await expect(member.collection('ballot_notifications').getFullList()).rejects.toMatchObject({
    status: 403,
  });
  await expect(
    member.collection('ballot_notifications').create({ kind: 'judge' }),
  ).rejects.toMatchObject({ status: 403 });
});

test('submitted debate feedback emails survive OTP sign-in and approval gates; drafts, edits and rolled-back batches stay silent', async ({
  page,
  request,
  f,
}, info) => {
  await prepareNotificationPage(page);
  const ballotId = crypto.randomUUID().replaceAll('-', '').slice(0, 15);
  const batch = f.admin.createBatch();
  batch.collection('ballots').create({
    id: ballotId,
    judge: f.judge.id,
    debate: f.debate.id,
    submitted_at: new Date().toISOString(),
  });
  batch
    .collection('speaker_evals')
    .create({ ballot: ballotId, speaker: f.alice.id, position: 'invalid' });
  await expect(batch.send()).rejects.toMatchObject({ status: 400 });
  expect(
    await f.admin
      .collection('ballot_notifications')
      .getFullList({ filter: f.admin.filter('source = {:id}', { id: ballotId }) }),
  ).toHaveLength(0);

  await f.admin
    .collection('ballots')
    .create({ id: ballotId, judge: f.judge.id, debate: f.debate.id });
  await flush(f);
  expect(await mail(request, f.alice['email'])).toHaveLength(0);
  // The real save path writes the submitted ballot before its evaluations.
  const submitted = f.admin.createBatch();
  submitted.collection('ballots').update(ballotId, {
    submitted_at: new Date().toISOString(),
    winner: 'aff',
    reason_for_decision: 'Clear evidence made the difference.',
  });
  for (const [speaker, position] of [
    [f.alice.id, 'aff1'],
    [f.bob.id, 'neg1'],
  ]) {
    submitted.collection('speaker_evals').create({
      ballot: ballotId,
      speaker,
      position,
      notes: 'Strong opening and clear structure.',
    });
  }
  await submitted.send();
  await flush(f);
  await poll(async () => (await mail(request, f.alice['email'])).length).toBe(1);
  expect(await mail(request, f.bob['email'])).toHaveLength(1);
  expect(await mail(request, f.judge['email'])).toHaveLength(0);
  const feedback = (await mail(request, f.alice['email']))[0]!;
  await emailScreenshot(page, feedback.data, 'feedback-email', info.project.name);
  const url = link(feedback.data, 'View your feedback');
  expect(new URL(url).pathname).toBe(`/ballot/${ballotId}`);
  await f.admin
    .collection('ballots')
    .update(ballotId, { reason_for_decision: 'Clear evidence made the difference. Well done!' });
  await flush(f);
  expect(await mail(request, f.alice['email'])).toHaveLength(1);

  await f.admin.collection('users').update(f.alice.id, { approved: false, category: '' });
  await page.goto(url);
  await expect(page.getByRole('heading', { name: 'Sign in or create account' })).toBeVisible();
  await expect(page).toHaveURL(url);
  await page.locator('#email').fill(f.alice['email']);
  await page.getByRole('button', { name: 'Email me a code' }).click();
  await expect(page.locator('#code')).toBeVisible();
  await poll(async () => (await mail(request, f.alice['email'])).length).toBe(2);
  const otp = (await mail(request, f.alice['email']))
    .at(-1)!
    .data.match(/<strong>(\d{6})<\/strong>/)?.[1];
  expect(otp).toBeTruthy();
  await page.locator('#code').fill(otp!);
  await page.getByRole('button', { name: 'Verify', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Welcome!' })).toBeVisible();
  await expect(page).toHaveURL(url);
  await screenshot(page, 'feedback-profile', info.project.name);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(
    page.getByText('A club admin still needs to approve your account.', { exact: false }),
  ).toBeVisible();
  await expect(page).toHaveURL(url);
  await screenshot(page, 'feedback-approval', info.project.name);
  await f.admin.collection('users').update(f.alice.id, { approved: true });
  await page.reload();
  await expect(page.getByText('Clear evidence made the difference. Well done!')).toBeVisible();
  await expect(page).toHaveURL(url);
  await screenshot(page, 'debate-feedback', info.project.name);

  // A signed-out/expired session returns to the same feedback after signing in.
  await page.evaluate(() => localStorage.removeItem('pocketbase_auth'));
  await page.reload();
  await expect(page.locator('#email')).toBeVisible();
  await passwordSignIn(page, f.alice['email']);
  await expect(page.getByText('Clear evidence made the difference. Well done!')).toBeVisible();
  await expect(page).toHaveURL(url);

  // Forwarding a link doesn't grant another account access.
  const outsider = new PocketBase(f.admin.baseURL);
  await outsider.collection('users').authWithPassword(f.secondJudge['email'], password);
  await expect(outsider.collection('ballots').getOne(ballotId)).rejects.toMatchObject({
    status: 404,
  });
  await page.evaluate(() => localStorage.removeItem('pocketbase_auth'));
  await page.reload();
  await passwordSignIn(page, f.secondJudge['email']);
  await expect(page.getByText('Debate ballot not found.', { exact: true })).toBeVisible();
  await expect(page).toHaveURL(url);
  await screenshot(page, 'feedback-no-access', info.project.name);
});

test('speech and standalone debate submissions email each participant a direct feedback link', async ({
  page,
  request,
  f,
}, info) => {
  await prepareNotificationPage(page);
  const speech = await f.admin.collection('speech_ballots').create({
    judge: f.judge.id,
    speakers: [f.alice.id, f.bob.id],
    event: 'duo',
    date: '2026-12-01',
    title: 'The river story',
    duration: '6:30',
    notes: 'Your opening story drew me in.',
    content: 4,
    organization: 4,
    impact: 4,
    characterization: 4,
    blocking: 4,
  });
  await flush(f);
  expect(await mail(request, f.alice['email'])).toHaveLength(0);
  await digestSpeech(f, 'Another speech from today');
  await f.admin
    .collection('speech_ballots')
    .update(speech.id, { submitted_at: new Date().toISOString() });
  await flush(f);
  await poll(async () => (await mail(request, f.alice['email'])).length).toBe(1);
  expect(await mail(request, f.bob['email'])).toHaveLength(1);
  await emailScreenshot(
    page,
    (await mail(request, f.alice['email']))[0]!.data,
    'daily-digest-email',
    info.project.name,
  );
  const url = `${process.env['APP_TEST_URL']}speech/${speech.id}`;
  expect((await mail(request, f.alice['email']))[0]!.data).toContain(url);
  await page.goto(url);
  await passwordSignIn(page, f.alice['email']);
  await expect(page.getByRole('heading', { name: 'The river story' })).toBeVisible();
  await expect(page.getByText('Your opening story drew me in.')).toBeVisible();
  await expect(page).toHaveURL(url);
  await screenshot(page, 'speech-feedback', info.project.name);

  const ballot = await f.admin.collection('ballots').create({ judge: f.judge.id });
  await f.admin
    .collection('speaker_evals')
    .create({ ballot: ballot.id, speaker: f.alice.id, position: 'aff1' });
  await f.admin.collection('ballots').update(ballot.id, { submitted_at: new Date().toISOString() });
  await flush(f);
  await poll(async () => (await mail(request, f.alice['email'])).length).toBe(2);
  expect(
    new URL(link((await mail(request, f.alice['email']))[1]!.data, 'View your feedback')).pathname,
  ).toBe(`/ballot/${ballot.id}`);
  expect(await mail(request, f.bob['email'])).toHaveLength(1);
});

test('a judge email destination survives an expired session and passkey sign-in', async ({
  page,
  request,
  f,
}) => {
  await prepareNotificationPage(page);
  const assigned = await f.admin.collection('debates').create({
    date: '2026-12-01',
    room: 'Passkey round',
    event: 'ld',
    aff_team: [f.alice.id],
    neg_team: [f.bob.id],
    judges: [f.judge.id],
  });
  await flush(f);
  await poll(async () => (await mail(request, f.judge['email'])).length).toBe(1);
  const url = link((await mail(request, f.judge['email']))[0]!.data, 'Judge this round');
  expect(new URL(url).pathname).toBe(`/judge/${assigned.id}`);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('WebAuthn.enable');
  const { authenticatorId } = await cdp.send('WebAuthn.addVirtualAuthenticator', {
    options: {
      protocol: 'ctap2',
      transport: 'internal',
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });
  try {
    await page.goto('/profile');
    await passwordSignIn(page, f.judge['email']);
    await page.getByRole('button', { name: 'Add a passkey', exact: true }).click();
    await expect(page.getByText('Passkey added. You can now use it to sign in.')).toBeVisible();
    await page.evaluate(() => {
      // Expired JWT in a persisted session must show sign-in at the deep link.
      const token = `${btoa('{}')}.${btoa(JSON.stringify({ exp: 1 }))}.expired`;
      localStorage.setItem('pocketbase_auth', JSON.stringify({ token, record: null }));
    });
    await page.goto(url);
    await expect(page.getByRole('heading', { name: 'Sign in or create account' })).toBeVisible();
    await expect(page).toHaveURL(url);
    await page.getByRole('button', { name: 'Sign in with a passkey', exact: true }).click();
    await expect(page.getByPlaceholder('Reason for decision…')).toBeVisible();
    await expect(page).toHaveURL(url);
  } finally {
    await cdp.send('WebAuthn.removeVirtualAuthenticator', { authenticatorId });
    await cdp.send('WebAuthn.disable');
  }
});

test(
  'delivery suppresses deleted ballots and archived recipients, and resumes an expired worker lease',
  { tag: '@integration' },
  async ({ request, f }) => {
    async function submittedSpeech() {
      return f.admin.collection('speech_ballots').create({
        judge: f.judge.id,
        speakers: [f.alice.id, f.bob.id],
        event: 'duo',
        date: '2026-12-01',
        title: 'A fresh submission',
        duration: '6:30',
        notes: 'Well prepared.',
        content: 4,
        organization: 4,
        impact: 4,
        characterization: 4,
        blocking: 4,
        submitted_at: new Date().toISOString(),
      });
    }
    const removed = await submittedSpeech();
    await f.admin.collection('speech_ballots').delete(removed.id);
    const deleted = await f.admin.collection('ballots').create({
      judge: f.judge.id,
      debate: f.debate.id,
      submitted_at: new Date().toISOString(),
    });
    await f.admin
      .collection('speaker_evals')
      .create({ ballot: deleted.id, speaker: f.alice.id, position: 'aff1' });
    await f.admin
      .collection('ballots')
      .update(deleted.id, { deleted_at: new Date().toISOString() });
    await flush(f);
    expect(await mail(request, f.alice['email'])).toHaveLength(0);
    expect(await mail(request, f.bob['email'])).toHaveLength(0);

    await f.admin.collection('users').update(f.alice.id, { archived: true });
    const speech = await submittedSpeech();
    const job = await f.admin
      .collection('ballot_notifications')
      .getFirstListItem(f.admin.filter('source = {:id}', { id: speech.id }));
    // A worker died while holding this lease. Expired leases are eligible again.
    await f.admin.collection('ballot_notifications').update(job.id, {
      next_attempt: '2020-01-01 00:00:00Z',
      attempts: 1,
    });
    await flush(f);
    await poll(async () => (await mail(request, f.bob['email'])).length).toBe(1);
    expect(await mail(request, f.alice['email'])).toHaveLength(0);
    const recovered = await f.admin.collection('ballot_notifications').getOne(job.id);
    expect(recovered['attempts']).toBe(2);
    expect(recovered['completed_at']).not.toBe('');
  },
);

async function signupAdmin(
  admin: PocketBase,
  overrides: { archived?: boolean; approved?: boolean; verified?: boolean } = {},
) {
  return admin.collection('users').create({
    email: `signup-admin-${crypto.randomUUID()}@example.com`,
    name: 'Club Admin',
    role: 'admin',
    approved: true,
    verified: true,
    password,
    passwordConfirm: password,
    ...overrides,
  });
}

async function flushSignup(admin: PocketBase, source: string) {
  await poll(async () => {
    await admin.send('/api/e2e/flush-notifications', { method: 'POST' });
    return (
      await admin.collection('ballot_notifications').getFullList({
        filter: admin.filter(
          'kind = "signup" && source = {:source} && completed_at = "" && next_attempt <= @now',
          { source },
        ),
      })
    ).length;
  }).toBe(0);
}

test('completed signups email admins a working approval link and retry delivery without duplicates', async ({
  page,
  request,
  f,
}, info) => {
  await prepareNotificationPage(page);
  const first = await signupAdmin(f.admin);
  const second = await signupAdmin(f.admin);
  const archived = await signupAdmin(f.admin, { archived: true });
  const unapproved = await signupAdmin(f.admin, { approved: false });
  const unverified = await signupAdmin(f.admin, { verified: false });
  const newcomer = new PocketBase(f.admin.baseURL);
  const email = `new-member-${crypto.randomUUID()}@example.com`;
  const account = await newcomer
    .collection('users')
    .create({ email, password, passwordConfirm: password });
  await flushSignup(f.admin, account.id);
  expect(await mail(request, first['email'])).toHaveLength(0);
  await newcomer.collection('users').authWithPassword(email, password);
  await newcomer.collection('users').update(account.id, { name: 'Sam <New>', role: 'parent' });
  await flushSignup(f.admin, account.id);
  expect(await mail(request, first['email'])).toHaveLength(0);
  // Email verification can happen before or after profile completion.
  await f.admin.collection('users').update(account.id, { verified: true });
  await request.post(
    `${process.env['MAIL_TEST_URL']}/fail-next?to=${encodeURIComponent(second['email'])}`,
  );
  await flushSignup(f.admin, account.id);
  await poll(async () => (await mail(request, first['email'])).length).toBe(1);
  const failed = await f.admin.collection('ballot_notifications').getFirstListItem(
    f.admin.filter('kind = "signup" && source = {:source} && recipient = {:recipient}', {
      source: account.id,
      recipient: second.id,
    }),
  );
  expect(failed['last_error']).toContain('451');
  await f.admin
    .collection('ballot_notifications')
    .update(failed.id, { next_attempt: '2020-01-01 00:00:00Z' });
  await Promise.all([flushSignup(f.admin, account.id), flushSignup(f.admin, account.id)]);
  expect(await mail(request, second['email'])).toHaveLength(1);
  await newcomer.collection('users').update(account.id, { name: 'Sam <New> Updated' });
  await flushSignup(f.admin, account.id);
  expect(await mail(request, first['email'])).toHaveLength(1);
  for (const excluded of [archived, unapproved, unverified, f.judge]) {
    expect(await mail(request, excluded['email'])).toHaveLength(0);
  }
  const message = (await mail(request, first['email']))[0]!;
  expect(message.data).toContain('Sam &lt;New&gt;');
  expect(message.data).toContain(email);
  expect(message.data).toContain('parent');
  await emailScreenshot(page, message.data, 'signup-email', info.project.name);
  const url = link(message.data, 'Review new members');
  expect(new URL(url).pathname).toBe('/admin-users');
  await page.goto(url);
  await passwordSignIn(page, first['email']);
  await expect(page.getByRole('heading', { name: 'Manage Users' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Search users' }).fill('Sam');
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await screenshot(page, 'signup-review', info.project.name);
  await page.getByRole('button', { name: 'Approve', exact: true }).click();
  await poll(async () => (await f.admin.collection('users').getOne(account.id))['approved']).toBe(
    true,
  );
  await expect(page.getByRole('button', { name: 'Approve', exact: true })).toBeHidden();
  await screenshot(page, 'signup-approved', info.project.name);
});

test(
  'signup delivery suppresses stale approvals and former admins',
  { tag: '@integration' },
  async ({ request, f }) => {
    const recipient = await signupAdmin(f.admin);
    const demoted = await signupAdmin(f.admin);
    const member = await f.admin.collection('users').create({
      email: `pending-${crypto.randomUUID()}@example.com`,
      verified: true,
      password,
      passwordConfirm: password,
    });
    // Verification before profile completion also queues the notification.
    await f.admin
      .collection('users')
      .update(member.id, { name: 'Pending Student', role: 'student' });
    await f.admin.collection('users').update(demoted.id, { role: 'parent' });
    await flushSignup(f.admin, member.id);
    expect(await mail(request, recipient['email'])).toHaveLength(1);
    expect(await mail(request, demoted['email'])).toHaveLength(0);
    for (const state of ['approved', 'archived', 'deleted']) {
      const pending = await f.admin.collection('users').create({
        email: `stale-${crypto.randomUUID()}@example.com`,
        name: 'Stale Signup',
        role: 'parent',
        verified: true,
        password,
        passwordConfirm: password,
      });
      if (state === 'deleted') await f.admin.collection('users').delete(pending.id);
      else await f.admin.collection('users').update(pending.id, { [state]: true });
      await flushSignup(f.admin, pending.id);
    }
    expect(await mail(request, recipient['email'])).toHaveLength(1);
  },
);

async function digestSpeech(f: Awaited<ReturnType<typeof fixture>>, title: string) {
  return f.admin.collection('speech_ballots').create({
    judge: f.judge.id,
    speakers: [f.alice.id],
    event: 'impromptu',
    date: '2026-12-01',
    title,
    notes: 'Clear delivery and strong evidence.',
    duration: '5:00',
    content: 4,
    organization: 4,
    delivery: 4,
    impact: 4,
    submitted_at: new Date().toISOString(),
  });
}

async function tick(f: Awaited<ReturnType<typeof fixture>>, at?: string) {
  return f.admin.send('/api/e2e/flush-notifications', {
    method: 'POST',
    ...(at ? { query: { at } } : {}),
  });
}

async function pendingDigest(f: Awaited<ReturnType<typeof fixture>>) {
  return f.admin
    .collection('ballot_notifications')
    .getFirstListItem(
      f.admin.filter('kind = "digest" && recipient = {:email}', { email: f.alice['email'] }),
    );
}

test(
  'daily digests combine speech and debate feedback, wait until 8 PM Eastern, and keep assignments immediate',
  { tag: '@integration' },
  async ({ f, request }) => {
    const first = await digestSpeech(f, 'First <speech>');
    const second = await digestSpeech(f, 'Second speech');
    const ballot = await f.admin.collection('ballots').create({ judge: f.judge.id });
    await f.admin
      .collection('speaker_evals')
      .create({ ballot: ballot.id, speaker: f.alice.id, position: 'aff1' });
    await f.admin
      .collection('ballots')
      .update(ballot.id, { submitted_at: new Date().toISOString() });
    await f.admin.collection('debates').update(f.debate.id, { judges: [f.judge.id] });
    await tick(f);
    expect(await mail(request, f.alice['email'])).toHaveLength(0);
    expect(await mail(request, f.judge['email'])).toHaveLength(1);
    const digest = await pendingDigest(f);
    const due = Date.parse(digest['source']);
    await tick(f, new Date(due - 1).toISOString());
    expect(await mail(request, f.alice['email'])).toHaveLength(0);
    await Promise.all([tick(f, new Date(due).toISOString()), tick(f, new Date(due).toISOString())]);
    const messages = await mail(request, f.alice['email']);
    expect(messages).toHaveLength(1);
    for (const path of [`speech/${first.id}`, `speech/${second.id}`, `ballot/${ballot.id}`]) {
      expect(messages[0]!.data).toContain(path);
    }
    expect(messages[0]!.data).toContain('First &lt;speech&gt;');
    await digestSpeech(f, 'After the digest');
    await tick(f, new Date(due + 60_000).toISOString());
    expect(await mail(request, f.alice['email'])).toHaveLength(1);
    const tomorrow = await pendingDigest(f);
    expect(Date.parse(tomorrow['source'])).toBeGreaterThan(due);
    await tick(f, tomorrow['source']);
    expect(await mail(request, f.alice['email'])).toHaveLength(2);
  },
);

test(
  'daily digest SMTP retries retain all feedback and suppress removed ballots',
  { tag: '@integration' },
  async ({ f, request }) => {
    const first = await digestSpeech(f, 'Retried speech');
    const second = await digestSpeech(f, 'Another retried speech');
    const removed = await digestSpeech(f, 'Removed speech');
    await tick(f);
    await f.admin.collection('speech_ballots').delete(removed.id);
    const digest = await pendingDigest(f);
    await request.post(
      `${process.env['MAIL_TEST_URL']}/fail-next?to=${encodeURIComponent(f.alice['email'])}`,
    );
    await tick(f, digest['source']);
    expect(await mail(request, f.alice['email'])).toHaveLength(0);
    const failed = await pendingDigest(f);
    expect(failed['last_error']).toContain('451');
    await Promise.all([tick(f, failed['next_attempt']), tick(f, failed['next_attempt'])]);
    const messages = await mail(request, f.alice['email']);
    expect(messages).toHaveLength(1);
    expect(messages[0]!.data).toContain(first.id);
    expect(messages[0]!.data).toContain(second.id);
    expect(messages[0]!.data).not.toContain(removed.id);
  },
);

test(
  'daily digest schedule follows Eastern daylight saving time and the 8 PM cutoff',
  { tag: '@integration' },
  async ({ f }) => {
    const schema = z.object({ nextDigest: z.string() });
    for (const [at, due] of [
      ['2026-01-15T23:00:00Z', '2026-01-16T01:00:00Z'],
      ['2026-07-15T23:00:00Z', '2026-07-16T00:00:00Z'],
      ['2026-03-08T01:00:00Z', '2026-03-09T00:00:00Z'],
      ['2026-11-01T00:00:00Z', '2026-11-02T01:00:00Z'],
    ]) {
      const result = schema.parse(await tick(f, at));
      expect(Date.parse(result.nextDigest)).toBe(Date.parse(due!));
    }
  },
);

test(
  'feedback queued before 8 PM keeps its cutoff when the worker resumes late',
  { tag: '@integration' },
  async ({ f, request }) => {
    const speech = await digestSpeech(f, 'Queued before the cutoff');
    const root = await f.admin
      .collection('ballot_notifications')
      .getFirstListItem(
        f.admin.filter('kind = "speech" && source = {:id} && recipient = ""', { id: speech.id }),
      );
    const due = Date.parse(root['digest_at']);
    await tick(f, new Date(due + 60_000).toISOString());
    expect(await mail(request, f.alice['email'])).toHaveLength(1);
    await tick(f, new Date(due + 120_000).toISOString());
    expect(await mail(request, f.alice['email'])).toHaveLength(1);
  },
);
