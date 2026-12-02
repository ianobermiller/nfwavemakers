const collection = 'ballot_notifications';

function timestamp(milliseconds = Date.now()) {
  return new Date(milliseconds).toISOString().replace('T', ' ');
}

function enqueue(app, kind, source, recipient = '', reassign = false) {
  const key = [kind, source, recipient].join(':');
  const existing = app.findRecordsByFilter(collection, 'key = {:key}', '', 1, 0, { key })[0];
  if (existing && !reassign) return;
  const record = existing || new Record(app.findCollectionByNameOrId(collection));
  record.set('key', key);
  record.set('kind', kind);
  record.set('source', source);
  record.set('recipient', recipient);
  record.set('completed_at', '');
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

function process(app, job) {
  const kind = job.getString('kind');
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
      for (const id of ids) enqueue(tx, kind, source.id, id);
      complete(tx, job);
    });
    return;
  }
  const user = app.findRecordsByFilter('users', 'id = {:id}', '', 1, 0, { id: recipient })[0];
  if (!ids.includes(recipient) || !user || user.getBool('archived') || !user.email()) {
    complete(app, job);
    return;
  }
  const meta = app.settings().meta;
  const base = String(meta.appURL).replace(/\/+$/, '');
  if (!/^https?:\/\//.test(base))
    throw new Error('Configure the public Application URL before sending ballot notifications.');
  const path = { judge: 'judge', ballot: 'ballot', speech: 'speech' }[kind];
  const url = kind === 'signup' ? `${base}/admin-users` : `${base}/${path}/${source.id}`;
  const action =
    kind === 'signup'
      ? 'Review new members'
      : kind === 'judge'
        ? 'Judge this round'
        : 'View your feedback';
  let detail = '';
  if (kind === 'signup') {
    detail = `${source.getString('name')} · ${source.email()} · ${source.getString('role')}`;
  } else if (kind === 'judge') {
    detail = [source.getString('date'), source.getString('room')].filter(Boolean).join(' · ');
  } else if (kind === 'speech') {
    detail = [source.getString('date'), source.getString('title')].filter(Boolean).join(' · ');
  } else if (source.getString('debate')) {
    const debate = app.findRecordById('debates', source.getString('debate'));
    detail = [debate.getString('date'), debate.getString('room')].filter(Boolean).join(' · ');
  }
  const introduction =
    kind === 'signup'
      ? 'A new member has signed up and is waiting for your approval.'
      : kind === 'judge'
        ? 'You have been assigned to judge a round.'
        : 'A judge has submitted a ballot. Your feedback is ready.';
  app.newMailClient().send(
    new MailerMessage({
      from: { address: meta.senderAddress, name: meta.senderName },
      to: [{ address: user.email() }],
      subject:
        kind === 'signup'
          ? 'New member awaiting approval — NF Wavemakers'
          : kind === 'judge'
            ? 'Your judging assignment — NF Wavemakers'
            : 'Your ballot feedback is ready — NF Wavemakers',
      text: `Hi ${user.getString('name') || 'there'},\n\n${introduction}\n${detail}\n\n${action}: ${url}\n\nSign in with your NF Wavemakers account to continue.`,
      html: `<p>Hi ${escapeHtml(user.getString('name') || 'there')},</p><p>${introduction}</p>${detail ? `<p>${escapeHtml(detail)}</p>` : ''}<p><a href="${escapeHtml(url)}">${action}</a></p><p>Sign in with your NF Wavemakers account to continue.</p>`,
    }),
  );
  complete(app, job);
}

function deliver(app) {
  for (let count = 0; count < 100; count++) {
    const claimed = [];
    // A persisted lease prevents overlapping cron/manual runs from sending the
    // same notification. A crashed worker's lease expires after 15 minutes.
    app.runInTransaction((tx) => {
      const job = tx.findRecordsByFilter(
        collection,
        'completed_at = "" && next_attempt <= {:now}',
        'next_attempt,id',
        1,
        0,
        { now: timestamp() },
      )[0];
      if (!job) return;
      job.set('next_attempt', timestamp(Date.now() + 15 * 60_000));
      job.set('attempts', job.getInt('attempts') + 1);
      tx.save(job);
      claimed.push(job);
    });
    const job = claimed[0];
    if (!job) return;
    try {
      process(app, job);
    } catch (error) {
      job.set('last_error', String(error).slice(0, 2000));
      const delay = Math.min(60, 2 ** Math.min(job.getInt('attempts') - 1, 6));
      job.set('next_attempt', timestamp(Date.now() + delay * 60_000));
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

module.exports = { saveAndQueue, deliver };
