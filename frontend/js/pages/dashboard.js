Pages.dashboard = function(app) {
  if (!Auth.isLoggedIn()) { Router.go('login'); return; }

  app.innerHTML = `
    <div class="section">
      <div class="sec-title">MON <span class="g">ESPACE</span></div>
      <div class="sec-sub">Profil · Comptes casino · Historique</div>
      <div id="dash-content"><div class="loading"><span class="spinner"></span>Chargement...</div></div>
    </div>
  `;

  Promise.all([API.me(), API.stats(), API.transactions(), API.myRedemptions()])
    .then(([user, stats, txs, rdms]) => {
      Auth.updateUser({ points: user.points });
      renderDash(user, stats, txs, rdms);
    })
    .catch(err => {
      document.getElementById('dash-content').innerHTML = `<div class="empty">Erreur : ${err.message}</div>`;
    });

  function renderDash(user, stats, txs, rdms) {
    const totalWag = Object.values(stats.byC).reduce((s, c) => s + c.wager, 0);
    const totalDep = Object.values(stats.byC).reduce((s, c) => s + c.deposit, 0);

    const casinosMeta = {
      ezz:     { label: 'EZZ.CASINO', color: 'var(--purple-light)' },
      mystake: { label: 'MYSTAKE',    color: 'var(--green)' },
      stake:   { label: 'STAKE',      color: 'var(--gold)' },
    };

    document.getElementById('dash-content').innerHTML = `
      <div class="dash-grid">

        <!-- LEFT COLUMN -->
        <div style="display:flex;flex-direction:column;gap:16px">

          <!-- Profile card -->
          <div class="dash-card">
            <div class="dash-card-title">Mon Profil</div>
            <div style="display:flex;align-items:center;gap:14px;margin-bottom:18px">
              <div style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,var(--purple),var(--green));display:flex;align-items:center;justify-content:center;font-family:'Bebas Neue',sans-serif;font-size:24px;color:white">
                ${user.username[0].toUpperCase()}
              </div>
              <div>
                <div style="font-family:'Barlow Condensed',sans-serif;font-size:20px;font-weight:700">${user.username}</div>
                <div style="font-size:13px;color:var(--text-dim)">${user.email}</div>
              </div>
            </div>
            <div class="dash-stat-row">
              <div class="dash-stat">
                <div class="dash-stat-v">${user.points.toLocaleString('fr-FR')}</div>
                <div class="dash-stat-l">Points dispo</div>
              </div>
              <div class="dash-stat">
                <div class="dash-stat-v" style="color:var(--green)">${user.totalPoints.toLocaleString('fr-FR')}</div>
                <div class="dash-stat-l">Points total</div>
              </div>
              <div class="dash-stat">
                <div class="dash-stat-v" style="color:var(--text-mid)">${fmtEur(totalWag)}</div>
                <div class="dash-stat-l">Total wagéré</div>
              </div>
              <div class="dash-stat">
                <div class="dash-stat-v" style="color:var(--text-mid)">${fmtEur(totalDep)}</div>
                <div class="dash-stat-l">Total déposé</div>
              </div>
            </div>
            <button class="btn btn-green btn-sm btn-full" onclick="Router.go('shop')">🎁 Dépenser mes points</button>
          </div>

          <!-- Casino accounts -->
          <div class="dash-card">
            <div class="dash-card-title">Mes Comptes Casino</div>
            <div class="casino-acc-list">
              ${['ezz', 'mystake', 'stake'].map(cid => {
                const acc = user.casinoAccounts.find(a => a.casino === cid);
                const meta = casinosMeta[cid];
                return `
                  <div class="casino-acc-item">
                    <div class="casino-acc-left">
                      <div class="casino-acc-logo ${cid}">${meta.label}</div>
                      ${acc
                        ? `<div class="casino-acc-user">${acc.username}</div>`
                        : `<div class="casino-acc-empty">Non lié</div>`
                      }
                    </div>
                    <button class="casino-acc-btn" onclick="openLinkModal('${cid}')" title="${acc ? 'Modifier' : 'Lier'}">
                      ${acc ? '✏️' : '➕'}
                    </button>
                  </div>`;
              }).join('')}
            </div>
            <div style="margin-top:14px;font-size:12px;color:var(--text-dim);line-height:1.5">
              ⚠️ Le pseudo doit correspondre exactement à ton identifiant sur le casino. Tes wagers seront crédités chaque semaine.
            </div>
          </div>

          <!-- Stats par casino -->
          <div class="dash-card">
            <div class="dash-card-title">Stats par Casino</div>
            ${['ezz', 'mystake', 'stake'].map(cid => {
              const s = stats.byC[cid];
              const meta = casinosMeta[cid];
              return `
                <div style="margin-bottom:14px">
                  <div style="font-family:'Barlow Condensed',sans-serif;font-size:12px;font-weight:700;letter-spacing:2px;color:${meta.color};margin-bottom:6px">${meta.label}</div>
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px">
                    <div style="background:var(--bg3);border-radius:4px;padding:8px;text-align:center">
                      <div style="font-family:'Bebas Neue',sans-serif;font-size:18px;color:var(--text)">${fmtEur(s.wager)}</div>
                      <div style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:var(--text-dim)">Wagéré</div>
                    </div>
                    <div style="background:var(--bg3);border-radius:4px;padding:8px;text-align:center">
                      <div style="font-family:'Bebas Neue',sans-serif;font-size:18px;color:var(--green)">${fmtEur(s.deposit)}</div>
                      <div style="font-size:9px;letter-spacing:2px;text-transform:uppercase;color:var(--text-dim)">Déposé</div>
                    </div>
                  </div>
                </div>`;
            }).join('')}
          </div>
        </div>

        <!-- RIGHT COLUMN -->
        <div style="display:flex;flex-direction:column;gap:16px">

          <!-- Transactions -->
          <div class="dash-card">
            <div class="dash-card-title">Historique des Transactions (50 dernières)</div>
            ${txs.length
              ? `<div class="tx-list">
                  ${txs.map(tx => `
                    <div class="tx-item">
                      <div class="tx-left">
                        <div class="tx-type-badge tx-type-${tx.type}">${tx.type === 'wager' ? 'Wager' : 'Dépôt'}</div>
                        <div>
                          <div class="tx-casino">${tx.casino}</div>
                          <div class="tx-date">${fmtDate(tx.createdAt)}</div>
                        </div>
                      </div>
                      <div style="text-align:right">
                        <div class="tx-amount">${fmtEur(tx.amount)}</div>
                        <div class="tx-pts">+${tx.points} pts</div>
                      </div>
                    </div>
                  `).join('')}
                </div>`
              : `<div class="empty" style="padding:30px">Aucune transaction pour l'instant</div>`
            }
          </div>

          <!-- Redemptions -->
          <div class="dash-card">
            <div class="dash-card-title">Mes Échanges Boutique</div>
            ${rdms.length
              ? `<div class="rdm-list">
                  ${rdms.map(r => `
                    <div class="rdm-item">
                      <div>
                        <div class="rdm-name">${r.item?.name || '—'}</div>
                        <div style="font-size:11px;color:var(--text-dim)">${fmtDate(r.createdAt)} · ${r.cost.toLocaleString('fr-FR')} pts</div>
                      </div>
                      <div class="rdm-status-${r.status}">${r.status === 'pending' ? '⏳ En attente' : r.status === 'delivered' ? '✅ Livré' : '❌ Annulé'}</div>
                    </div>
                  `).join('')}
                </div>`
              : `<div class="empty" style="padding:30px">Aucun échange — <a href="#shop" style="color:var(--purple-light)">voir la boutique</a></div>`
            }
          </div>

        </div>
      </div>
    `;
  }

  window.openLinkModal = function(casino) {
    const meta = { ezz: 'EZZ.Casino', mystake: 'MyStake', stake: 'Stake.com' };
    const user = Auth.getUser();
    const existing = user?.casinoAccounts?.find(a => a.casino === casino);

    Modal.open(`
      <button class="modal-close" onclick="Modal.close()">✕</button>
      <div class="modal-title">LIER ${meta[casino].toUpperCase()}</div>
      <p style="color:var(--text-mid);font-size:14px;margin-bottom:20px">
        Entre ton pseudo exact sur <strong>${meta[casino]}</strong>. Il doit correspondre à l'identifiant affiché dans ton profil casino.
      </p>
      <div class="form-group">
        <label class="form-label">Pseudo Casino</label>
        <input class="form-input" id="casino-username-input" placeholder="Ton pseudo sur ${meta[casino]}" value="${existing?.username || ''}" autofocus>
        <div class="form-error" id="link-error"></div>
      </div>
      <div style="display:flex;gap:10px;margin-top:4px">
        <button class="btn btn-ghost btn-sm" onclick="Modal.close()">Annuler</button>
        <button class="btn btn-purple" id="link-confirm-btn" onclick="doLinkCasino('${casino}')">Confirmer</button>
      </div>
    `);
  };

  window.doLinkCasino = async function(casino) {
    const username = document.getElementById('casino-username-input').value.trim();
    const btn = document.getElementById('link-confirm-btn');
    const errEl = document.getElementById('link-error');
    if (!username) { errEl.textContent = 'Entre ton pseudo'; return; }
    btn.textContent = '...'; btn.disabled = true;
    try {
      const data = await API.linkCasino({ casino, username });
      Auth.updateUser({ casinoAccounts: data.casinoAccounts });
      Modal.close();
      toast(`${casino.toUpperCase()} lié avec succès !`, 'success');
      Pages.dashboard(app);
    } catch (err) {
      btn.textContent = 'Confirmer'; btn.disabled = false;
      errEl.textContent = err.message;
    }
  };
};

// ── LOGIN ──────────────────────────────────────────────────────────────────────
Pages.login = function(app) {
  if (Auth.isLoggedIn()) { Router.go('dashboard'); return; }
  app.innerHTML = `
    <div class="auth-wrap">
      <div class="auth-card">
        <div class="auth-title">CONNEXION</div>
        <div class="auth-sub">Accède à ton espace PRTheory</div>
        <div class="form-group">
          <label class="form-label">Email</label>
          <input class="form-input" id="login-email" type="email" placeholder="ton@email.com" autofocus>
        </div>
        <div class="form-group">
          <label class="form-label">Mot de passe</label>
          <input class="form-input" id="login-pass" type="password" placeholder="••••••••">
          <div class="form-error" id="login-error"></div>
        </div>
        <button class="btn btn-purple btn-full" id="login-btn" onclick="doLogin()">Se connecter</button>
        <div class="auth-switch">Pas encore de compte ? <a onclick="Router.go('register')">S'inscrire</a></div>
      </div>
    </div>`;
  document.getElementById('login-pass').addEventListener('keydown', e => { if(e.key==='Enter') doLogin(); });
  window.doLogin = async function() {
    const email = document.getElementById('login-email').value.trim();
    const pass  = document.getElementById('login-pass').value;
    const btn   = document.getElementById('login-btn');
    const errEl = document.getElementById('login-error');
    errEl.textContent = '';
    if (!email || !pass) { errEl.textContent = 'Remplis tous les champs'; return; }
    btn.textContent='...'; btn.disabled=true;
    try {
      const data = await API.login({ email, password: pass });
      Auth.setSession(data.token, data.user);
      toast(`Bienvenue ${data.user.username} !`, 'success');
      Router.go('dashboard');
    } catch(err) { errEl.textContent=err.message; btn.textContent='Se connecter'; btn.disabled=false; }
  };
};

// ── REGISTER ──────────────────────────────────────────────────────────────────
Pages.register = function(app) {
  if (Auth.isLoggedIn()) { Router.go('dashboard'); return; }
  app.innerHTML = `
    <div class="auth-wrap">
      <div class="auth-card">
        <div class="auth-title">INSCRIPTION</div>
        <div class="auth-sub">Rejoins PRTheory · Accumule des points · Échange des récompenses</div>
        <div class="form-group">
          <label class="form-label">Pseudo (affiché dans le classement)</label>
          <input class="form-input" id="reg-username" type="text" placeholder="MonPseudo" autofocus maxlength="24">
        </div>
        <div class="form-group">
          <label class="form-label">Email</label>
          <input class="form-input" id="reg-email" type="email" placeholder="ton@email.com">
        </div>
        <div class="form-group">
          <label class="form-label">Mot de passe (8 caractères min)</label>
          <input class="form-input" id="reg-pass" type="password" placeholder="••••••••">
          <div class="form-error" id="reg-error"></div>
        </div>
        <div style="font-size:12px;color:var(--text-dim);margin-bottom:16px;line-height:1.5">
          En t'inscrivant, tu acceptes les conditions PRTheory. Interdit aux mineurs. 18+ uniquement. Jouer comporte des risques : endettement, dépendance. 09 74 75 13 13.
        </div>
        <button class="btn btn-purple btn-full" id="reg-btn" onclick="doRegister()">Créer mon compte</button>
        <div class="auth-switch">Déjà un compte ? <a onclick="Router.go('login')">Se connecter</a></div>
      </div>
    </div>`;
  window.doRegister = async function() {
    const username = document.getElementById('reg-username').value.trim();
    const email    = document.getElementById('reg-email').value.trim();
    const pass     = document.getElementById('reg-pass').value;
    const btn      = document.getElementById('reg-btn');
    const errEl    = document.getElementById('reg-error');
    errEl.textContent = '';
    if (!username || !email || !pass) { errEl.textContent = 'Remplis tous les champs'; return; }
    if (pass.length < 8) { errEl.textContent = 'Mot de passe trop court (8 car. min)'; return; }
    btn.textContent='...'; btn.disabled=true;
    try {
      const data = await API.register({ username, email, password: pass });
      Auth.setSession(data.token, data.user);
      toast('Compte créé ! Bienvenue 🎉', 'success');
      Router.go('dashboard');
    } catch(err) { errEl.textContent=err.message; btn.textContent='Créer mon compte'; btn.disabled=false; }
  };
};
