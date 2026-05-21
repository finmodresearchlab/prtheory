// ── Auth state ───────────────────────────────────────────────────────────────
const Auth = {
  _user: null,

  get user() { return this._user; },
  get token() { return localStorage.getItem('prt_token'); },
  get isLoggedIn() { return !!this.token && !!this._user; },

  async init() {
    if (!this.token) return;
    try {
      this._user = await API.me();
    } catch {
      this.logout(false);
    }
  },

  async login(email, password) {
    const { token, user } = await API.login({ email, password });
    localStorage.setItem('prt_token', token);
    this._user = user;
    this._refreshNav();
  },

  async register(username, email, password) {
    const { token, user } = await API.register({ username, email, password });
    localStorage.setItem('prt_token', token);
    this._user = user;
    this._refreshNav();
  },

  logout(redirect = true) {
    localStorage.removeItem('prt_token');
    this._user = null;
    this._refreshNav();
    if (redirect) Router.go('home');
    toast('Déconnecté', 'info');
  },

  updateUser(data) {
    this._user = { ...this._user, ...data };
    this._refreshNav();
  },

  _refreshNav() {
    const nr = document.getElementById('nav-right');
    if (!nr) return;
    if (this.isLoggedIn) {
      nr.innerHTML = `
        <span style="font-family:'Barlow Condensed',sans-serif;font-size:13px;letter-spacing:1px;color:var(--text-mid)">
          <span style="color:var(--purple-light)">${this._user.points}</span> pts
        </span>
        <button class="btn btn-ghost btn-sm" onclick="Router.go('profile')">Mon compte</button>
        <button class="btn btn-red btn-sm" onclick="Auth.logout()">Quitter</button>
      `;
    } else {
      nr.innerHTML = `<button class="btn btn-purple btn-sm" onclick="showAuthModal()">Connexion / Inscription</button>`;
    }
  }
};

// ── Toast ─────────────────────────────────────────────────────────────────────
function toast(msg, type = 'success') {
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = `toast toast-${type}`;
  t.textContent = msg;
  c.appendChild(t);
  setTimeout(() => t.remove(), 3100);
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function openModal(html) {
  const o = document.getElementById('modal-overlay');
  document.getElementById('modal-box').innerHTML = html;
  o.classList.remove('hidden');
  o.onclick = (e) => { if (e.target === o) closeModal(); };
}
function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

// ── Auth modal ────────────────────────────────────────────────────────────────
function showAuthModal(tab = 'login') {
  openModal(`
    <button class="modal-close" onclick="closeModal()">✕</button>
    <div class="modal-title">Bienvenue</div>
    <div class="modal-sub">Connecte-toi pour lier tes comptes casino et accéder à la boutique</div>
    <div class="modal-tabs">
      <button class="modal-tab ${tab==='login'?'active':''}" id="tab-login" onclick="switchAuthTab('login')">Connexion</button>
      <button class="modal-tab ${tab==='register'?'active':''}" id="tab-register" onclick="switchAuthTab('register')">Inscription</button>
    </div>
    <div id="auth-form-container"></div>
  `);
  switchAuthTab(tab);
}

function switchAuthTab(tab) {
  document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
  const activeTab = document.getElementById('tab-' + tab);
  if (activeTab) activeTab.classList.add('active');

  const container = document.getElementById('auth-form-container');
  if (!container) return;

  if (tab === 'login') {
    container.innerHTML = `
      <div class="form-group"><label>Email</label><input id="a-email" type="email" placeholder="ton@email.com"></div>
      <div class="form-group"><label>Mot de passe</label><input id="a-pass" type="password" placeholder="••••••••"></div>
      <div id="auth-err" style="color:var(--red);font-size:13px;margin-bottom:12px;display:none"></div>
      <button class="btn btn-purple" style="width:100%" onclick="doLogin()">Se connecter</button>
      <div class="form-footer">Pas encore de compte ? <a onclick="switchAuthTab('register')">S'inscrire</a></div>
    `;
  } else {
    container.innerHTML = `
      <div class="form-group"><label>Pseudo</label><input id="a-user" type="text" placeholder="MonPseudo"></div>
      <div class="form-group"><label>Email</label><input id="a-email" type="email" placeholder="ton@email.com"></div>
      <div class="form-group"><label>Mot de passe</label><input id="a-pass" type="password" placeholder="Min 6 caractères"></div>
      <div id="auth-err" style="color:var(--red);font-size:13px;margin-bottom:12px;display:none"></div>
      <button class="btn btn-purple" style="width:100%" onclick="doRegister()">Créer mon compte</button>
      <div class="form-footer">Déjà inscrit ? <a onclick="switchAuthTab('login')">Se connecter</a></div>
    `;
  }
}

async function doLogin() {
  const email = document.getElementById('a-email')?.value?.trim();
  const pass  = document.getElementById('a-pass')?.value;
  const err   = document.getElementById('auth-err');
  try {
    await Auth.login(email, pass);
    closeModal();
    toast('Connexion réussie 👋', 'success');
    Router.go('profile');
  } catch (e) {
    err.textContent = e.message; err.style.display = 'block';
  }
}

async function doRegister() {
  const user  = document.getElementById('a-user')?.value?.trim();
  const email = document.getElementById('a-email')?.value?.trim();
  const pass  = document.getElementById('a-pass')?.value;
  const err   = document.getElementById('auth-err');
  try {
    await Auth.register(user, email, pass);
    closeModal();
    toast('Compte créé ! Bienvenue 🎰', 'success');
    Router.go('profile');
  } catch (e) {
    err.textContent = e.message; err.style.display = 'block';
  }
}
