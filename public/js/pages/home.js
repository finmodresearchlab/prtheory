Pages.home = () => `
<div class="hero">
  <div class="hero-eyebrow">Casino Streaming × EZZ.Casino × MyStake × Stake</div>
  <h1>
    <span class="w">JOUE.</span><br>
    <span class="p">MONTE.</span><br>
    <span class="g">GAGNE.</span>
  </h1>
  <p class="hero-sub">Lie tes comptes · Accumule des points · Échange des récompenses</p>
  <div class="hero-btns">
    <button class="btn btn-purple btn-lg" onclick="Router.go('leaderboard')">🏆 Leaderboard</button>
    <button class="btn btn-green btn-lg" onclick="Router.go('shop')">🛍️ Boutique</button>
    ${!Auth.isLoggedIn ? `<button class="btn btn-ghost btn-lg" onclick="showAuthModal('register')">Créer un compte →</button>` : ''}
  </div>
</div>

<div class="divider"></div>

<div class="page">
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:60px">
    ${[
      { icon:'🎰', title:'3 Casinos', desc:'EZZ.Casino, MyStake et Stake — lie tous tes pseudos en un seul profil' },
      { icon:'⚡', title:'Points automatiques', desc:'1€ wagéré = 1 pt · 1€ déposé = 5 pts — calculés automatiquement' },
      { icon:'🏆', title:'Leaderboard live', desc:'Classement global et par casino, mis à jour par l\'équipe PRTheory' },
      { icon:'🛍️', title:'Boutique exclusive', desc:'Échange tes points contre du cash, des bonus, des merch et des expériences' },
      { icon:'👑', title:'Rôles VIP', desc:'Grimpe dans les rangs et débloque des avantages Discord exclusifs' },
      { icon:'📺', title:'Live Rumble', desc:'Bonus Hunt, giveaways et sessions en direct avec l\'équipe' },
    ].map(f => `
      <div class="card" style="padding:22px">
        <div style="font-size:28px;margin-bottom:10px">${f.icon}</div>
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:17px;font-weight:700;letter-spacing:1px;color:var(--text);margin-bottom:6px">${f.title}</div>
        <div style="font-size:13px;color:var(--text-mid);line-height:1.5">${f.desc}</div>
      </div>
    `).join('')}
  </div>

  <!-- Teaser leaderboard -->
  <div class="s-title">TOP <span class="grad-green">WAGERS</span></div>
  <div class="s-sub">Classement global · Tous casinos confondus</div>
  <div id="home-lb-preview">
    <div class="empty-state"><div class="e-icon">⏳</div><p>Chargement...</p></div>
  </div>
  <div style="text-align:center;margin-top:24px">
    <button class="btn btn-ghost" onclick="Router.go('leaderboard')">Voir le classement complet →</button>
  </div>
</div>
`;

Pages.home_init = async () => {
  try {
    const rows = await API.leaderboard();
    const top5 = rows.slice(0, 5);
    const container = document.getElementById('home-lb-preview');
    if (!container) return;

    if (!top5.length) {
      container.innerHTML = '<div class="empty-state"><div class="e-icon">🏜️</div><p>Aucun joueur encore inscrit</p></div>';
      return;
    }

    const max = top5[0].wagered || 1;
    container.innerHTML = `
      <div class="lb-head"><span>#</span><span>Joueur</span><span>Wagéré</span><span>Progression</span><span>Points</span></div>
      <div class="lb-rows">
        ${top5.map((p, i) => {
          const rank = i + 1;
          const pct = Math.round((p.wagered / max) * 100);
          return `
          <div class="lb-row ${rank<=3?'r'+rank:''}" style="animation-delay:${i*0.06}s">
            <div class="rank-col">${rank===1?'♛':rank}</div>
            <div><div class="p-name">${p.username}</div><div class="p-sub">Tous casinos</div></div>
            <div class="num-r wager-c">€${p.wagered.toLocaleString('fr-FR')}</div>
            <div class="prog-wrap">
              <div class="prog-bar"><div class="prog-fill" style="width:${pct}%"></div></div>
              <span class="pct">${pct}%</span>
            </div>
            <div class="num-r" style="color:var(--purple-light)">${p.points.toLocaleString('fr-FR')} pts</div>
          </div>`;
        }).join('')}
      </div>
    `;
  } catch (e) {
    console.error(e);
  }
};
