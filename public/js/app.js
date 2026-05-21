// ── Boot ─────────────────────────────────────────────────────────────────────
(async () => {
  // 1. Restore auth session
  await Auth.init();

  // 2. Refresh nav
  Auth._refreshNav();

  // 3. Start router
  Router.init();
})();
