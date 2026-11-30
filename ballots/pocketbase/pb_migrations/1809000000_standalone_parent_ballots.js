migrate(
  (app) => {
    const ballots = app.findCollectionByNameOrId('ballots');
    const member = '@request.auth.approved = true && @request.auth.verified = true';
    const judge = '(@request.auth.role = "parent" || @request.auth.role = "admin")';
    ballots.createRule = `${member} && judge = @request.auth.id && @request.body.deleted_at:isset = false && (@request.body.debate != "" || ${judge})`;
    app.save(ballots);
  },
  (app) => {
    const ballots = app.findCollectionByNameOrId('ballots');
    ballots.createRule =
      '@request.auth.approved = true && @request.auth.verified = true && judge = @request.auth.id && @request.body.deleted_at:isset = false && @request.body.debate != ""';
    app.save(ballots);
  },
);
