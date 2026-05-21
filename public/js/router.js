const Pages = {};

const Router = {
  current: 'home',

  routes: {
    home:        { render: () => Pages.home(),        init: () => Pages.home_init?.() },
    casinos:     { render: () => Pages.casinos(),     init: () => Pages.casinos_init?.() },
    leaderboard: { render: () => Pages.leaderboard(), init: () => Pages.leaderboard_init?.() },
    shop:        { render: () => Pages.shop(),        init: () => Pages.shop_init?.() },
    profile:     { render: () => Pages.profile(),     init: () => Pages.profile_init?.() },
  },

  go(page) {
    if (!this.routes[page]) page = 'home';
    this.current = page;
    window.location.hash = page;
    this._render(page);
  },

  _render(page) {
    const route = this.routes[page] || this.routes['home'];
    const app = document.getElementById('app');
    app.innerHTML = route.render();
    window.scrollTo(0, 0);

    // Update nav active state
    document.querySelectorAll('.nav-link').forEach(l => {
      l.classList.toggle('active', l.dataset.page === page);
    });

    // Run page-specific init
    setTimeout(() => route.init?.(), 0);
  },

  init() {
    // Handle hash navigation
    window.addEventListener('hashchange', () => {
      const page = window.location.hash.replace('#', '') || 'home';
      if (page !== this.current) this._render(page);
    });

    // Intercept nav clicks
    document.addEventListener('click', (e) => {
      const link = e.target.closest('[data-page]');
      if (link && !link.classList.contains('nav-logo')) {
        e.preventDefault();
        this.go(link.dataset.page);
      }
    });

    // Initial page
    const hash = window.location.hash.replace('#', '');
    const startPage = this.routes[hash] ? hash : 'home';
    this._render(startPage);
  }
};
