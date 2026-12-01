migrate(
  (app) => {
    app.save(
      new Collection({
        name: 'ballot_notifications',
        type: 'base',
        // No API rules: only server hooks and superusers can access the outbox.
        fields: [
          { name: 'key', type: 'text', required: true },
          {
            name: 'kind',
            type: 'select',
            required: true,
            maxSelect: 1,
            values: ['ballot', 'speech', 'judge'],
          },
          { name: 'source', type: 'text', required: true },
          { name: 'recipient', type: 'text' },
          { name: 'completed_at', type: 'date' },
          { name: 'next_attempt', type: 'date', required: true },
          { name: 'attempts', type: 'number', onlyInt: true, min: 0 },
          { name: 'last_error', type: 'text', max: 2000 },
        ],
        indexes: [
          'CREATE UNIQUE INDEX idx_ballot_notifications_key ON ballot_notifications (key)',
          'CREATE INDEX idx_ballot_notifications_due ON ballot_notifications (completed_at, next_attempt)',
        ],
      }),
    );
  },
  (app) => app.delete(app.findCollectionByNameOrId('ballot_notifications')),
);
