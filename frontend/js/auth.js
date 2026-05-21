const Auth = (() => {
  let _user = null;

  function getUser() { return _user; }
  function isLoggedIn() { return !!_user && !!localStorage.getItem('prt_token'); }

  function setSession(token, user) {
    localStorage.setItem('prt_token', token);
    localStorage.setItem('prt_user', JSON.stringify(user));
    _user = user;
    renderNav();
  }

  function logout() {
    localStorage.removeItem('prt_token');
    localStorage.removeItem('prt_user');
    _user = null;
    renderNav();
    Router.go('home');
  }

  function init() {
    const stored = localStorage.getItem('prt_user');
    if (stored) {
      try { _user = JSON.parse(stored); } catch {}
    }
    renderNav();
  }

  function updateUser(partial) {
    _user = { ..._user, ...partial };
    localStorage.setItem('prt_user', JSON.stringify(_user));
    renderNav();
  }

  function renderNav() {
    const el = document.getElementById('nav-auth');
    if (!el) return;
    if (_user) {
      el.innerHTML = `
        <div class="nav-user">
          <div class="nav-points" onclick="Router.go('dashboard')">
            ✦ ${(_user.points || 0).toLocaleString('fr-FR')} pts
          </div>
          <div class="nav-avatar" onclick="Router.go('dashboard')" title="${_user.username}">
            ${_user.username[0].toUpperCase()}
          </div>
          <button class="btn-nav btn-nav-ghost" onclick="Auth.logout()">Déco</button>
        </div>`;
    } else {
      el.innerHTML = `
        <button class="btn-nav btn-nav-ghost" onclick="Router.go('login')">Connexion</button>
        <button class="btn-nav btn-nav-solid" onclick="Router.go('register')">S'inscrire</button>`;
    }
  }

  return { init, getUser, isLoggedIn, setSession, logout, updateUser };
})();

// ── Toast ─────────────────────────────────────────────────────────────────────
function toast(msg, type = 'info') {
  const el = document.createElement('div');
  el.className = `toast-msg toast-${type}`;
  el.textContent = msg;
  document.getElementById('toast').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// ── Modal ─────────────────────────────────────────────────────────────────────
const Modal = {
  open(html) {
    document.getElementById('modal-box').innerHTML = html;
    document.getElementById('modal-overlay').classList.add('open');
  },
  close() {
    document.getElementById('modal-overlay').classList.remove('open');
  }
};

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'modal-overlay') Modal.close();
  });
});

// ── Copy helper ───────────────────────────────────────────────────────────────
function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    const orig = btn.textContent;
    btn.textContent = '✓ Copié';
    setTimeout(() => btn.textContent = orig, 1500);
  });
}

// ── Format ────────────────────────────────────────────────────────────────────
function fmtEur(n) { return '€' + Number(n).toLocaleString('fr-FR'); }
function fmtPts(n) { return Number(n).toLocaleString('fr-FR') + ' pts'; }
function fmtDate(d) { return new Date(d).toLocaleDateString('fr-FR', { day:'2-digit', month:'short', year:'numeric' }); }
