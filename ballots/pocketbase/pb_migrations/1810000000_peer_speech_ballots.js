migrate(
  (app) => {
    const ballots = app.findCollectionByNameOrId('speech_ballots');
    const member =
      '@request.auth.id != "" && @request.auth.approved = true && @request.auth.verified = true && @request.auth.archived = false';
    const judge =
      '(@request.auth.role = "parent" || @request.auth.role = "admin" || @request.auth.role = "student")';
    ballots.createRule = `(${member}) && ${judge} && judge = @request.auth.id`;
    ballots.updateRule = `(${member}) && ${judge} && judge = @request.auth.id && submitted_at = "" && @request.body.judge:changed = false`;
    ballots.deleteRule = `(${member}) && ${judge} && judge = @request.auth.id && submitted_at = ""`;
    app.save(ballots);
  },
  (app) => {
    const ballots = app.findCollectionByNameOrId('speech_ballots');
    const member =
      '@request.auth.id != "" && @request.auth.approved = true && @request.auth.verified = true && @request.auth.archived = false';
    const judge = '(@request.auth.role = "parent" || @request.auth.role = "admin")';
    ballots.createRule = `(${member}) && ${judge} && judge = @request.auth.id`;
    ballots.updateRule = `(${member}) && ${judge} && judge = @request.auth.id && submitted_at = "" && @request.body.judge:changed = false`;
    ballots.deleteRule = `(${member}) && ${judge} && judge = @request.auth.id && submitted_at = ""`;
    app.save(ballots);
  },
);
