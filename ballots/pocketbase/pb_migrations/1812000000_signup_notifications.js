migrate(
  (app) => {
    const collection = app.findCollectionByNameOrId('ballot_notifications');
    collection.fields.getByName('kind').values = ['ballot', 'speech', 'judge', 'signup'];
    app.save(collection);
  },
  (app) => {
    for (const job of app.findRecordsByFilter('ballot_notifications', 'kind = "signup"')) {
      app.delete(job);
    }
    const collection = app.findCollectionByNameOrId('ballot_notifications');
    collection.fields.getByName('kind').values = ['ballot', 'speech', 'judge'];
    app.save(collection);
  },
);
