const collection = 'ballot_notifications';

function timestamp(milliseconds = Date.now()) {
  return new Date(milliseconds).toISOString().replace('T', ' ');
}

function nextDigest(milliseconds = Date.now(), tomorrow = false) {
  const local = new DateTime(new Date(milliseconds).toISOString())
    .time()
    .in(new Timezone('America/New_York'));
  const day = (tomorrow || local.hour() >= 20 ? local.addDate(0, 0, 1) : local).format(
    '2006-01-02',
  );
  return String(new DateTime(`${day} 20:00:00`, 'America/New_York'));
}

function isFeedback(kind) {
  return kind === 'speech' || kind === 'ballot';
}

function enqueue(app, kind, source, recipient = '', reassign = false, digestAt = '') {
  const key = [kind, source, recipient].join(':');
  const existing = app.findRecordsByFilter(collection, 'key = {:key}', '', 1, 0, { key })[0];
  if (existing && !reassign) return;
  const record = existing || new Record(app.findCollectionByNameOrId(collection));
  record.set('key', key);
  record.set('kind', kind);
  record.set('source', source);
  record.set('recipient', recipient);
  record.set('completed_at', '');
  if (isFeedback(kind)) record.set('digest_at', digestAt || nextDigest());
  record.set('next_attempt', timestamp());
  record.set('attempts', 0);
  record.set('last_error', '');
  app.save(record);
}

function needsApproval(user) {
  return (
    user.getBool('verified') &&
    !user.getBool('approved') &&
    !user.getBool('archived') &&
    Boolean(user.getString('name').trim()) &&
    ['student', 'parent'].includes(user.getString('role'))
  );
}

function saveAndQueue(e) {
  const original = e.record.original();
  const name = e.record.collection().name;
  const before = name === 'debates' ? original.getStringSlice('judges') : [];
  const submitted = original.getString('submitted_at');
  const app = e.app;
  try {
    app.runInTransaction((tx) => {
      e.app = tx;
      e.next();
      if (e.record.getString('deleted_at')) return;
      if (name === 'users') {
        if (needsApproval(e.record) && !needsApproval(original)) {
          enqueue(tx, 'signup', e.record.id);
        }
      } else if (name === 'debates') {
        for (const id of e.record.getStringSlice('judges')) {
          if (!before.includes(id)) enqueue(tx, 'judge', e.record.id, id, true);
        }
      } else if (!submitted && e.record.getString('submitted_at')) {
        // Expand recipients after commit: speaker evaluations can follow the
        // ballot in the same atomic batch, especially on first submission.
        enqueue(tx, name === 'ballots' ? 'ballot' : 'speech', e.record.id);
      }
    });
  } finally {
    e.app = app;
  }
}

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  );
}

function sourceRecord(app, job) {
  const name = { ballot: 'ballots', speech: 'speech_ballots', judge: 'debates', signup: 'users' }[
    job.getString('kind')
  ];
  return app.findRecordsByFilter(name, 'id = {:id}', '', 1, 0, { id: job.getString('source') })[0];
}

function recipients(app, job, source) {
  if (job.getString('kind') === 'signup') {
    return app
      .findRecordsByFilter(
        'users',
        'role = "admin" && archived = false && approved = true && verified = true',
        '',
        0,
        0,
      )
      .map((user) => user.id);
  }
  if (job.getString('kind') === 'judge') return source.getStringSlice('judges');
  if (job.getString('kind') === 'speech') return source.getStringSlice('speakers');
  return app
    .findRecordsByFilter('speaker_evals', 'ballot = {:id}', '', 0, 0, { id: source.id })
    .map((evaluation) => evaluation.getString('speaker'))
    .filter(Boolean);
}

function complete(app, job) {
  job.set('completed_at', timestamp());
  job.set('last_error', '');
  app.save(job);
}

function stageFeedback(app, job, user, now) {
  app.runInTransaction((tx) => {
    const key = `digest:${user.email().trim().toLowerCase()}`;
    let digest = tx.findRecordsByFilter(collection, 'key = {:key}', '', 1, 0, { key })[0];
    if (!digest) {
      digest = new Record(tx.findCollectionByNameOrId(collection));
      digest.set('key', key);
      digest.set('kind', 'digest');
      digest.set('recipient', user.email().trim().toLowerCase());
    }
    if (!job.getString('digest_at')) job.set('digest_at', nextDigest(now));
    // Reuse one job per address. After delivery, source holds the next allowed
    // 8 PM slot so newly queued feedback cannot send a second email that day.
    if (!digest.id || digest.getString('completed_at')) {
      digest.set(
        'source',
        timestamp(
          Math.max(
            Date.parse(digest.getString('source')) || 0,
            Date.parse(job.getString('digest_at')),
          ),
        ),
      );
      digest.set('next_attempt', digest.getString('source'));
      digest.set('completed_at', '');
      digest.set('attempts', 0);
      digest.set('last_error', '');
    }
    tx.save(digest);
    job.set('digest', key);
    tx.save(job);
  });
}

function sendDigest(app, job, now) {
  const members = app.findRecordsByFilter(
    collection,
    'digest = {:key} && completed_at = "" && digest_at <= {:cutoff}',
    'digest_at,id',
    0,
    0,
    { key: job.getString('key'), cutoff: job.getString('source') },
  );
  const entries = [];
  const meta = app.settings().meta;
  const base = String(meta.appURL).replace(/\/+$/, '');
  if (!/^https?:\/\//.test(base))
    throw new Error('Configure the public Application URL before sending ballot notifications.');
  for (const member of members) {
    const source = sourceRecord(app, member);
    const user = app.findRecordsByFilter('users', 'id = {:id}', '', 1, 0, {
      id: member.getString('recipient'),
    })[0];
    if (
      !source ||
      source.getString('deleted_at') ||
      !source.getString('submitted_at') ||
      !user ||
      user.getBool('archived') ||
      !user.email() ||
      !recipients(app, member, source).includes(user.id)
    )
      continue;
    // An address changed while feedback was pending: regroup it before delivery.
    if (user.email().trim().toLowerCase() !== job.getString('recipient')) {
      stageFeedback(app, member, user, now);
      continue;
    }
    const kind = member.getString('kind');
    let detail = [source.getString('date'), source.getString('title')].filter(Boolean).join(' · ');
    if (kind === 'ballot' && source.getString('debate')) {
      const debate = app.findRecordsByFilter('debates', 'id = {:id}', '', 1, 0, {
        id: source.getString('debate'),
      })[0];
      if (debate)
        detail = [debate.getString('date'), debate.getString('room')].filter(Boolean).join(' · ');
    }
    entries.push({
      label: [user.getString('name'), kind === 'speech' ? 'Speech' : 'Debate', detail]
        .filter(Boolean)
        .join(' · '),
      url: `${base}/${kind === 'speech' ? 'speech' : 'ballot'}/${source.id}`,
    });
  }
  if (entries.length) {
    app.newMailClient().send(
      new MailerMessage({
        from: { address: meta.senderAddress, name: meta.senderName },
        to: [{ address: job.getString('recipient') }],
        subject: 'Your daily ballot feedback — NF Wavemakers',
        text: `Hi there,\n\nYour new ballot feedback is ready.\n\n${entries.map((entry) => `${entry.label}\nView your feedback: ${entry.url}`).join('\n\n')}\n\nSign in with your NF Wavemakers account to continue.`,
        html: `<p>Hi there,</p><p>Your new ballot feedback is ready.</p>${entries.map((entry) => `<p>${escapeHtml(entry.label)}<br><a href="${escapeHtml(entry.url)}">View your feedback</a></p>`).join('')}<p>Sign in with your NF Wavemakers account to continue.</p>`,
      }),
    );
  }
  app.runInTransaction((tx) => {
    for (const member of members) {
      const fresh = tx.findRecordById(collection, member.id);
      if (fresh.getString('digest') === job.getString('key')) complete(tx, fresh);
    }
    const remaining = tx.findRecordsByFilter(
      collection,
      'digest = {:key} && completed_at = ""',
      '',
      1,
      0,
      { key: job.getString('key') },
    );
    job.set('source', nextDigest(now, entries.length > 0));
    if (remaining.length) {
      job.set('next_attempt', job.getString('source'));
      job.set('attempts', 0);
      job.set('last_error', '');
      tx.save(job);
    } else complete(tx, job);
  });
}

function process(app, job, now) {
  const kind = job.getString('kind');
  if (kind === 'digest') return sendDigest(app, job, now);
  const source = sourceRecord(app, job);
  if (
    !source ||
    source.getString('deleted_at') ||
    (kind === 'signup'
      ? !needsApproval(source)
      : kind !== 'judge' && !source.getString('submitted_at'))
  ) {
    complete(app, job);
    return;
  }
  const ids = [...new Set(recipients(app, job, source))];
  const recipient = job.getString('recipient');
  if (!recipient) {
    app.runInTransaction((tx) => {
      for (const id of ids) enqueue(tx, kind, source.id, id, false, job.getString('digest_at'));
      complete(tx, job);
    });
    return;
  }
  const user = app.findRecordsByFilter('users', 'id = {:id}', '', 1, 0, { id: recipient })[0];
  if (!ids.includes(recipient) || !user || user.getBool('archived') || !user.email()) {
    complete(app, job);
    return;
  }
  if (isFeedback(kind)) return stageFeedback(app, job, user, now);
  const meta = app.settings().meta;
  const base = String(meta.appURL).replace(/\/+$/, '');
  if (!/^https?:\/\//.test(base))
    throw new Error('Configure the public Application URL before sending ballot notifications.');
  const url = kind === 'signup' ? `${base}/admin-users` : `${base}/judge/${source.id}`;
  const action = kind === 'signup' ? 'Review new members' : 'Judge this round';
  const detail =
    kind === 'signup'
      ? `${source.getString('name')} · ${source.email()} · ${source.getString('role')}`
      : [source.getString('date'), source.getString('room')].filter(Boolean).join(' · ');
  const introduction =
    kind === 'signup'
      ? 'A new member has signed up and is waiting for your approval.'
      : 'You have been assigned to judge a round.';
  app.newMailClient().send(
    new MailerMessage({
      from: { address: meta.senderAddress, name: meta.senderName },
      to: [{ address: user.email() }],
      subject:
        kind === 'signup'
          ? 'New member awaiting approval — NF Wavemakers'
          : 'Your judging assignment — NF Wavemakers',
      text: `Hi ${user.getString('name') || 'there'},\n\n${introduction}\n${detail}\n\n${action}: ${url}\n\nSign in with your NF Wavemakers account to continue.`,
      html: `<p>Hi ${escapeHtml(user.getString('name') || 'there')},</p><p>${introduction}</p>${detail ? `<p>${escapeHtml(detail)}</p>` : ''}<p><a href="${escapeHtml(url)}">${action}</a></p><p>Sign in with your NF Wavemakers account to continue.</p>`,
    }),
  );
  complete(app, job);
}

function deliver(app, now) {
  const live = now === undefined;
  for (let count = 0; count < 100; count++) {
    if (live) now = Date.now();
    const claimed = [];
    // A persisted lease prevents overlapping cron/manual runs from sending the
    // same notification. A crashed worker's lease expires after 15 minutes.
    app.runInTransaction((tx) => {
      const job = tx.findRecordsByFilter(
        collection,
        'completed_at = "" && digest = "" && next_attempt <= {:now}',
        'next_attempt,id',
        1,
        0,
        { now: timestamp(now) },
      )[0];
      if (!job) return;
      job.set('next_attempt', timestamp(now + 15 * 60_000));
      job.set('attempts', job.getInt('attempts') + 1);
      tx.save(job);
      claimed.push(job);
    });
    const job = claimed[0];
    if (!job) return;
    try {
      process(app, job, now);
    } catch (error) {
      job.set('last_error', String(error).slice(0, 2000));
      const delay = Math.min(60, 2 ** Math.min(job.getInt('attempts') - 1, 6));
      job.set('next_attempt', timestamp(now + delay * 60_000));
      app.save(job);
      app
        .logger()
        .error(
          'Ballot notification failed; will retry',
          'notification',
          job.id,
          'error',
          String(error),
        );
    }
  }
}

module.exports = { saveAndQueue, deliver, nextDigest };
