migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('ballot_notifications');
    collection.fields.getByName('kind').values = ['ballot', 'speech', 'judge', 'signup', 'digest'];
    collection.fields.add(new TextField({ name: 'digest' }));
    collection.fields.add(new DateField({ name: 'digest_at' }));
    collection.indexes = [
      ...collection.indexes,
      'CREATE INDEX idx_ballot_notifications_digest ON ballot_notifications (digest, completed_at, digest_at)',
    ];
    app.save(collection);
  },
  (app) => {
    for (const job of app.findRecordsByFilter('ballot_notifications', 'kind = "digest"'))
      app.delete(job);
    const collection = app.findCollectionByNameOrId('ballot_notifications');
    collection.indexes = collection.indexes.filter(
      (index) => !index.includes('idx_ballot_notifications_digest'),
    );
    collection.fields.removeByName('digest');
    collection.fields.removeByName('digest_at');
    collection.fields.getByName('kind').values = ['ballot', 'speech', 'judge', 'signup'];
    app.save(collection);
  },
);
