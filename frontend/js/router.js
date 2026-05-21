const Router = (() => {
  const pages = {
    home:        Pages.home,
    casinos:     Pages.casinos,
    leaderboard: Pages.leaderboard,
    shop:        Pages.shop,
    dashboard:   Pages.dashboard,
    login:       Pages.login,
    register:    Pages.register,
  };

  let current = null;

  function go(page, params = {}) {
    // Redirect protected pages
    if (page === 'dashboard' && !Auth.isLoggedIn()) { go('login'); return; }

    current = page;
    window.location.hash = page;

    const app = document.getElementById('app');
    app.innerHTML = '<div class="loading"><span class="spinner"></span>Chargement...</div>';

    // Update nav active
    document.querySelectorAll('.nav-link').forEach(a => {
      a.classList.toggle('active', a.getAttribute('href') === '#' + page);
    });

    const fn = pages[page];
    if (fn) fn(app, params);
    else app.innerHTML = '<div class="empty">Page introuvable</div>';

    window.scrollTo(0, 0);
  }

  function init() {
    Auth.init();
    const hash = window.location.hash.replace('#', '') || 'home';
    go(hash);

    window.addEventListener('hashchange', () => {
      const h = window.location.hash.replace('#', '') || 'home';
      if (h !== current) go(h);
    });

    // Nav clicks
    document.getElementById('nav').addEventListener('click', e => {
      const a = e.target.closest('.nav-link');
      if (!a) return;
      e.preventDefault();
      const page = a.getAttribute('href').replace('#', '');
      go(page);
    });
  }

  return { go, init };
})();

document.addEventListener('DOMContentLoaded', () => Router.init());
