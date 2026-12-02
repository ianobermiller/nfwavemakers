migrate(
  (app) => {
    const read = '@request.auth.role ?= "admin" || (@request.auth.id != "" && @request.auth.approved = true && @request.auth.verified = true)';
    app.save(new Collection({
      name: 'debate_judge_status',
      type: 'view',
      listRule: read,
      viewRule: read,
      viewQuery: `
        SELECT d.id, d.id AS debate,
          COALESCE((SELECT GROUP_CONCAT(DISTINCT b.judge) FROM ballots b
            WHERE b.debate = d.id AND b.deleted_at = '' AND b.submitted_at != ''), '') AS submitted_judge_ids
        FROM debates d WHERE d.deleted_at = ''
      `,
    }));
  },
  (app) => {
    app.delete(app.findCollectionByNameOrId('debate_judge_status'));
  },
);
