onRecordValidate((e) => {
  const record = e.record;
  const event = record.getString('event');
  const speakers = record.getStringSlice('speakers');
  for (const id of speakers) {
    const student = e.app.findRecordById('users', id);
    if (id === record.getString('judge'))
      throw new BadRequestError('Choose a peer to judge, not yourself.');
    if (student.getString('role') !== 'student')
      throw new BadRequestError('Select a student for each speaker.');
  }
  if (event !== 'duo' && speakers.length > 1)
    throw new BadRequestError('Only Duo has two students.');
  if (record.getString('submitted_at')) {
    if (!event || speakers.length !== (event === 'duo' ? 2 : 1))
      throw new BadRequestError('Choose an event and its student(s).');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(record.getString('date')))
      throw new BadRequestError('Enter the speech date.');
    if (!/^\d{1,3}:[0-5]\d$/.test(record.getString('duration')))
      throw new BadRequestError('Enter speech time as minutes:seconds.');
    if (!record.getString('notes').trim()) throw new BadRequestError('Add constructive feedback.');
    const interpretation = ['duo', 'open', 'biblical-thematic'].includes(event);
    const criteria = [
      'content',
      'organization',
      'impact',
      ...(interpretation ? ['characterization', 'blocking'] : ['vocal', 'physical']),
    ];
    for (const key of criteria) {
      if (record.getInt(key) < 1 || record.getInt(key) > 5)
        throw new BadRequestError('Score all five criteria from 1 to 5.');
    }
  }
  e.next();
}, 'speech_ballots');
