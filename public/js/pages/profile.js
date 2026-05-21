const CASINO_NAMES = { ezz: 'EZZ.Casino', mystake: 'MyStake', stake: 'Stake.com' };
const CASINO_COLORS = { ezz: 'var(--purple-light)', mystake: 'var(--green)', stake: 'var(--gold)' };

Pages.profile = () => {
  if (!Auth.isLoggedIn) {
    return `
    <div class="page-narrow" style="text-align:center;padding-top:100px">
      <div style="font-size:48px;margin-bottom:16px">🔒</div>
      <div class="s-title">Connexion requise</div>
      <p style="color:var(--text-mid);margin-bottom:24px">Crée un compte pour accéder à ton profil</p>
      <button class="btn btn-purple btn-lg" onclick="showAuthModal()">Se connecter / S'inscrire</button>
    </div>`;
  }

  const u = Auth.user;
  const initial = u.username[0].toUpperCase();

  return `
<div class="page">
  <div class="profile-grid">

    <!-- Colonne gauche : profil + points -->
    <div style="display:flex;flex-direction:column;gap:16px">

      <div class="profile-card">
        <div class="profile-avatar">${initial}</div>
        <div class="profile-username">${u.username}</div>
        <div class="profile-email">${u.email}</div>
        <div class="points-display">
          <div class="points-val">${u.points.toLocaleString('fr-FR')}</div>
          <div class="points-lbl">Points disponibles</div>
        </div>
        <button class="btn btn-green" style="width:100%" onclick="Router.go('shop')">🛍️ Dépenser mes points</button>
      </div>

      <!-- Lier les casinos -->
      <div class="profile-card">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--text-dim);margin-bottom:16px">Mes comptes casino</div>

        ${['ezz','mystake','stake'].map(casino => {
          const acc = (u.casinoAccounts || []).find(a => a.casino === casino);
          return `
          <div class="casino-link-row">
            <div>
              <div class="cl-name" style="color:${CASINO_COLORS[casino]}">${CASINO_NAMES[casino]}</div>
              ${acc
                ? `<div class="cl-pseudo">${acc.pseudo} ${acc.verified ? '<span class="cl-verified">✓ Vérifié</span>' : '<span class="cl-unverified">⏳ En attente</span>'}</div>`
                : `<div class="cl-pseudo" style="color:var(--text-dim)">Non lié</div>`
              }
            </div>
            <div style="display:flex;gap:6px">
              <button class="btn btn-ghost btn-sm" onclick="showLinkModal('${casino}')">${acc ? '✏️' : 'Lier'}</button>
              ${acc ? `<button class="btn btn-red btn-sm" onclick="unlinkCasino('${casino}')">✕</button>` : ''}
            </div>
          </div>`;
        }).join('')}

        <div style="margin-top:14px;padding-top:14px;border-top:1px solid var(--border);font-size:12px;color:var(--text-dim);line-height:1.6">
          ⚠️ Entre exactement le pseudo utilisé sur le casino. L'équipe PRTheory le vérifiera pour activer le suivi.
        </div>
      </div>
    </div>

    <!-- Colonne droite : stats + commandes -->
    <div style="display:flex;flex-direction:column;gap:16px">

      <!-- Stats globales -->
      <div class="profile-card">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--text-dim);margin-bottom:16px">Mes statistiques</div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:12px" id="profile-stats">
          <div style="background:var(--bg3);border-radius:5px;padding:14px;text-align:center">
            <div style="font-family:'Bebas Neue',sans-serif;font-size:28px;color:var(--purple-light)" id="stat-wager">—</div>
            <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:var(--text-dim)">Total wagéré</div>
          </div>
          <div style="background:var(--bg3);border-radius:5px;padding:14px;text-align:center">
            <div style="font-family:'Bebas Neue',sans-serif;font-size:28px;color:var(--green)" id="stat-deposit">—</div>
            <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:var(--text-dim)">Total déposé</div>
          </div>
          <div style="background:var(--bg3);border-radius:5px;padding:14px;text-align:center">
            <div style="font-family:'Bebas Neue',sans-serif;font-size:28px;color:var(--text)" id="stat-earned">—</div>
            <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:var(--text-dim)">Points gagnés</div>
          </div>
          <div style="background:var(--bg3);border-radius:5px;padding:14px;text-align:center">
            <div style="font-family:'Bebas Neue',sans-serif;font-size:28px;color:var(--gold)" id="stat-spent">—</div>
            <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:var(--text-dim)">Points dépensés</div>
          </div>
        </div>
      </div>

      <!-- Mes commandes -->
      <div class="profile-card">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--text-dim);margin-bottom:16px">Mes commandes</div>
        <div id="orders-list">
          <div class="empty-state" style="padding:30px"><div class="e-icon">⏳</div><p>Chargement...</p></div>
        </div>
      </div>
    </div>

  </div>
</div>`;
};

Pages.profile_init = async () => {
  if (!Auth.isLoggedIn) return;
  try {
    const full = await API.me();
    Auth.updateUser(full);
    updateProfileStats(full);
    loadOrders();
  } catch {}
};

function updateProfileStats(u) {
  const totalW = (u.casinoAccounts || []).reduce((s, a) => s + a.totalWagered, 0);
  const totalD = (u.casinoAccounts || []).reduce((s, a) => s + a.totalDeposited, 0);
  const sw = document.getElementById('stat-wager');
  const sd = document.getElementById('stat-deposit');
  const se = document.getElementById('stat-earned');
  const ssp = document.getElementById('stat-spent');
  if (sw) sw.textContent = '€' + totalW.toLocaleString('fr-FR');
  if (sd) sd.textContent = '€' + totalD.toLocaleString('fr-FR');
  if (se) se.textContent = (u.pointsEarned || 0).toLocaleString('fr-FR');
  if (ssp) ssp.textContent = (u.pointsSpent || 0).toLocaleString('fr-FR');
}

async function loadOrders() {
  const el = document.getElementById('orders-list');
  if (!el) return;
  try {
    const orders = await API.myOrders();
    if (!orders.length) {
      el.innerHTML = '<div class="empty-state" style="padding:20px"><div class="e-icon">📦</div><p>Aucune commande</p></div>';
      return;
    }
    el.innerHTML = orders.map(o => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:11px 0;border-bottom:1px solid var(--border)">
        <div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:15px;font-weight:700">${o.item?.image || '🎁'} ${o.itemName}</div>
          <div style="font-size:11px;color:var(--text-dim)">${new Date(o.createdAt).toLocaleDateString('fr-FR')} · ${o.cost.toLocaleString('fr-FR')} pts</div>
        </div>
        <span class="tag ${o.status==='fulfilled'?'tag-green':o.status==='cancelled'?'tag-red':'tag-gold'}">
          ${{pending:'⏳ En cours',fulfilled:'✓ Livré',cancelled:'✕ Annulé'}[o.status]}
        </span>
      </div>
    `).join('');
  } catch {
    el.innerHTML = '<div style="color:var(--text-dim);font-size:13px">Erreur de chargement</div>';
  }
}

function showLinkModal(casino) {
  const current = (Auth.user.casinoAccounts || []).find(a => a.casino === casino);
  openModal(`
    <button class="modal-close" onclick="closeModal()">✕</button>
    <div class="modal-title" style="color:${CASINO_COLORS[casino]}">${CASINO_NAMES[casino]}</div>
    <div class="modal-sub">Entre ton pseudo exactement tel qu'il apparaît sur le casino</div>
    <div class="form-group">
      <label>Ton pseudo ${CASINO_NAMES[casino]}</label>
      <input id="link-pseudo" type="text" placeholder="MonPseudoCasino" value="${current?.pseudo || ''}">
    </div>
    <div id="link-err" style="color:var(--red);font-size:13px;margin-bottom:12px;display:none"></div>
    <button class="btn btn-purple" style="width:100%" onclick="doLinkCasino('${casino}')">
      ${current ? 'Mettre à jour' : 'Lier mon compte'}
    </button>
    <div style="margin-top:14px;font-size:12px;color:var(--text-dim);line-height:1.6">
      L'équipe PRTheory vérifiera ton pseudo sous 24-48h. Tu recevras une confirmation sur Discord.
    </div>
  `);
}

async function doLinkCasino(casino) {
  const pseudo = document.getElementById('link-pseudo')?.value?.trim();
  const err = document.getElementById('link-err');
  if (!pseudo) { err.textContent = 'Pseudo requis'; err.style.display='block'; return; }
  try {
    const { casinoAccounts } = await API.linkCasino({ casino, pseudo });
    Auth.updateUser({ casinoAccounts });
    closeModal();
    toast(`Compte ${CASINO_NAMES[casino]} lié ! Vérification en cours ⏳`, 'success');
    Router.go('profile');
  } catch (e) {
    err.textContent = e.message; err.style.display='block';
  }
}

async function unlinkCasino(casino) {
  if (!confirm(`Délier ton compte ${CASINO_NAMES[casino]} ?`)) return;
  try {
    const { casinoAccounts } = await API.unlinkCasino(casino);
    Auth.updateUser({ casinoAccounts });
    toast(`Compte ${CASINO_NAMES[casino]} délié`, 'info');
    Router.go('profile');
  } catch (e) {
    toast(e.message, 'error');
  }
}
