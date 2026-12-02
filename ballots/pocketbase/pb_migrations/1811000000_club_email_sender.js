migrate(
  (app) => {
    const settings = app.settings();
    if (settings.meta.senderAddress === "noreply@updates.obermillers.com") {
      settings.meta.senderAddress = "noreply@updates.nfwavemakers.com";
      app.save(settings);
    }
  },
  (app) => {
    const settings = app.settings();
    if (settings.meta.senderAddress === "noreply@updates.nfwavemakers.com") {
      settings.meta.senderAddress = "noreply@updates.obermillers.com";
      app.save(settings);
    }
  },
);
