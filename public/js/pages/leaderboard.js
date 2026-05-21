let _lbCasino = 'all';

Pages.leaderboard = () => `
<div class="page">
  <div class="s-title">WAGER <span class="grad-green">LEADERBOARD</span></div>
  <div class="s-sub">Classement en temps réel · Mis à jour par l'équipe PRTheory</div>

  <div class="lb-tabs" id="lb-casino-tabs">
    ${[
      { key:'all',      label:'🌐 Global' },
      { key:'ezz',      label:'EZZ.Casino' },
      { key:'mystake',  label:'MyStake' },
      { key:'stake',    label:'Stake' },
    ].map(t => `
      <button class="lb-tab ${_lbCasino===t.key?'active-'+(_lbCasino==='all'?'ezz':_lbCasino):''}"
        data-casino="${t.key}" onclick="switchLbCasino('${t.key}')">${t.label}</button>
    `).join('')}
  </div>

  <div class="lb-meta">
    <div class="lb-stats" id="lb-stats-row">
      <div class="lb-stat"><div class="lb-stat-val" id="lb-total">—</div><div class="lb-stat-lbl">Total wagéré</div></div>
      <div class="lb-stat"><div class="lb-stat-val" id="lb-players">—</div><div class="lb-stat-lbl">Joueurs</div></div>
    </div>
    <div id="lb-countdown" style="font-family:'Barlow Condensed',sans-serif;font-size:13px;letter-spacing:1px;color:var(--text-dim)"></div>
  </div>

  <div class="lb-head"><span>#</span><span>Joueur</span><span>Wagéré</span><span>Progression</span><span>Points</span></div>
  <div class="lb-rows" id="lb-rows-container">
    <div class="empty-state"><div class="e-icon">⏳</div><p>Chargement...</p></div>
  </div>

  <div style="margin-top:30px;background:var(--bg2);border:1px solid var(--border);border-radius:6px;padding:20px 24px">
    <div style="font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--text-dim);margin-bottom:8px">Règle des points</div>
    <div style="display:flex;gap:24px;flex-wrap:wrap">
      <span style="font-size:14px;color:var(--text-mid)">💸 <strong style="color:var(--text)">1€ wagéré</strong> = 1 point</span>
      <span style="font-size:14px;color:var(--text-mid)">💰 <strong style="color:var(--text)">1€ déposé</strong> = 5 points</span>
      <span style="font-size:14px;color:var(--text-mid)">🏆 <strong style="color:var(--text)">Classement</strong> = bonus points mensuels</span>
    </div>
  </div>
</div>
`;

Pages.leaderboard_init = async () => {
  startLbCountdown();
  await loadLeaderboard();
};

async function loadLeaderboard() {
  try {
    const casino = _lbCasino === 'all' ? null : _lbCasino;
    const rows = await API.leaderboard(casino);
    renderLb(rows);
  } catch {
    document.getElementById('lb-rows-container').innerHTML =
      '<div class="empty-state"><div class="e-icon">⚠️</div><p>Erreur de chargement</p></div>';
  }
}

function renderLb(rows) {
  const container = document.getElementById('lb-rows-container');
  if (!container) return;

  if (!rows.length) {
    container.innerHTML = '<div class="empty-state"><div class="e-icon">🏜️</div><p>Aucun joueur encore classé</p></div>';
    return;
  }

  const max = rows[0].wagered || 1;
  let totalW = 0; rows.forEach(r => totalW += r.wagered);

  const totalEl = document.getElementById('lb-total');
  const playersEl = document.getElementById('lb-players');
  if (totalEl) totalEl.textContent = '€' + totalW.toLocaleString('fr-FR');
  if (playersEl) playersEl.textContent = rows.length;

  container.innerHTML = rows.map((p, i) => {
    const rank = i + 1;
    const pct = Math.round((p.wagered / max) * 100);
    return `
    <div class="lb-row ${rank<=3?'r'+rank:''}" style="animation-delay:${i*0.05}s">
      <div class="rank-col">${rank===1?'♛':rank}</div>
      <div>
        <div class="p-name">${p.username}</div>
        <div class="p-sub">${p.pseudo && p.pseudo !== p.username ? p.pseudo : (_lbCasino !== 'all' ? _lbCasino.toUpperCase() : 'Tous casinos')}</div>
      </div>
      <div class="num-r wager-c">€${p.wagered.toLocaleString('fr-FR')}</div>
      <div class="prog-wrap">
        <div class="prog-bar"><div class="prog-fill" style="width:${pct}%"></div></div>
        <span class="pct">${pct}%</span>
      </div>
      <div class="num-r" style="color:var(--purple-light)">${p.points.toLocaleString('fr-FR')} pts</div>
    </div>`;
  }).join('');
}

function switchLbCasino(casino) {
  _lbCasino = casino;
  document.querySelectorAll('.lb-tab').forEach(t => {
    t.className = 'lb-tab';
    if (t.dataset.casino === casino) {
      const accent = casino === 'all' ? 'ezz' : casino;
      t.classList.add('active-' + accent);
    }
  });
  loadLeaderboard();
}

let _cdInterval;
function startLbCountdown() {
  clearInterval(_cdInterval);
  function update() {
    const el = document.getElementById('lb-countdown');
    if (!el) { clearInterval(_cdInterval); return; }
    const now = new Date();
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const d = Math.floor((end - now) / 86400000);
    const h = Math.floor(((end - now) % 86400000) / 3600000);
    const m = Math.floor(((end - now) % 3600000) / 60000);
    const s = Math.floor(((end - now) % 60000) / 1000);
    const pad = n => String(n).padStart(2, '0');
    el.innerHTML = `Fin du mois dans : <strong style="color:var(--text);font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:1px">${pad(d)}j ${pad(h)}h ${pad(m)}m ${pad(s)}s</strong>`;
  }
  update();
  _cdInterval = setInterval(update, 1000);
}
