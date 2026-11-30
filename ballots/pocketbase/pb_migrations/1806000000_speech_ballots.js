migrate((app) => {
  const users = app.findCollectionByNameOrId('users');
  const member = '@request.auth.id != "" && @request.auth.approved = true && @request.auth.verified = true && @request.auth.archived = false';
  const judge = '(@request.auth.role = "parent" || @request.auth.role = "admin")';
  const read = `(${member}) && (@request.auth.role = "admin" || judge = @request.auth.id || (submitted_at != "" && speakers.id ?= @request.auth.id))`;
  app.save(new Collection({
    name: 'speech_ballots', type: 'base',
    listRule: read, viewRule: read,
    createRule: `(${member}) && ${judge} && judge = @request.auth.id`,
    updateRule: `(${member}) && ${judge} && judge = @request.auth.id && submitted_at = "" && @request.body.judge:changed = false`,
    deleteRule: `(${member}) && ${judge} && judge = @request.auth.id && submitted_at = ""`,
    fields: [
      { name: 'judge', type: 'relation', collectionId: users.id, maxSelect: 1, required: true },
      { name: 'speakers', type: 'relation', collectionId: users.id, maxSelect: 2 },
      { name: 'event', type: 'select', maxSelect: 1, values: ['apologetics', 'extemporaneous', 'impromptu', 'biblical-thematic', 'duo', 'open', 'after-dinner', 'digital', 'informative', 'persuasive'] },
      { name: 'date', type: 'text', max: 10 }, { name: 'title', type: 'text', max: 500 },
      { name: 'duration', type: 'text', max: 8 }, { name: 'timer_issue', type: 'bool' }, { name: 'script_used', type: 'bool' },
      { name: 'rank', type: 'number', min: 0, max: 8, onlyInt: true }, { name: 'notes', type: 'text', max: 10000 },
      ...['content', 'organization', 'vocal', 'physical', 'characterization', 'blocking', 'impact'].map(name => ({ name, type: 'number', min: 0, max: 5, onlyInt: true })),
      { name: 'submitted_at', type: 'date' },
    ],
    indexes: ['CREATE INDEX idx_speech_ballots_judge ON speech_ballots (judge, date)', 'CREATE INDEX idx_speech_ballots_date ON speech_ballots (date DESC, id DESC)'],
  }));
}, (app) => app.delete(app.findCollectionByNameOrId('speech_ballots')));
