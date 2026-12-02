onRecordCreate(
  (e) => {
    require(`${__hooks}/ballot_notifications.js`).saveAndQueue(e);
  },
  'users',
  'debates',
  'ballots',
  'speech_ballots',
);

onRecordUpdate(
  (e) => {
    require(`${__hooks}/ballot_notifications.js`).saveAndQueue(e);
  },
  'users',
  'debates',
  'ballots',
  'speech_ballots',
);

cronAdd('ballot-notifications', '* * * * *', () => {
  require(`${__hooks}/ballot_notifications.js`).deliver($app);
});
