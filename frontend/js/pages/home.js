const Pages = {};

Pages.home = function(app) {
  app.innerHTML = `
    <!-- HERO -->
    <div class="hero">
      <div class="hero-eyebrow">PRTheory × EZZ Casino · MyStake · Stake.com</div>
      <h1>
        <span class="w">JOUE.</span><br>
        <span class="p">MONTE.</span><br>
        <span class="g">GAGNE.</span>
      </h1>
      <p class="hero-sub">Wager Race · Bonus Hunt Live · Boutique de Récompenses</p>
      <div class="hero-cta">
        ${Auth.isLoggedIn()
          ? `<button class="btn btn-purple" onclick="Router.go('dashboard')">🎮 Mon espace</button>
             <button class="btn btn-green" onclick="Router.go('leaderboard')">🏆 Classement</button>`
          : `<button class="btn btn-purple" onclick="Router.go('register')">Créer mon compte</button>
             <button class="btn btn-green" onclick="Router.go('leaderboard')">🏆 Voir le classement</button>`
        }
      </div>
    </div>

    <div class="divider"></div>

    <!-- FEATURES -->
    <div class="section" style="text-align:center">
      <div class="sec-title">COMMENT <span class="g">ÇA MARCHE</span></div>
      <div class="sec-sub">3 étapes pour rejoindre la communauté PRTheory</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;text-align:left">
        ${[
          ['01', '🎰', 'Crée ton compte', 'Inscris-toi gratuitement et lie tes pseudos casino EZZ, MyStake et Stake.'],
          ['02', '⚡', 'Wager & accumule', 'Chaque euro wagéré = 1 point. Les dépôts rapportent le double.'],
          ['03', '🏆', 'Échange & gagne', 'Cashback, free spins, merch exclusif, accès VIP — la boutique t\'attend.']
        ].map(([n,ic,title,desc]) => `
          <div style="background:var(--bg2);border:1px solid var(--border);border-radius:8px;padding:24px;position:relative;overflow:hidden">
            <div style="font-family:'Bebas Neue',sans-serif;font-size:80px;color:rgba(255,255,255,0.03);position:absolute;top:-10px;right:10px;line-height:1">${n}</div>
            <div style="font-size:32px;margin-bottom:12px">${ic}</div>
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:18px;font-weight:700;margin-bottom:6px">${title}</div>
            <div style="font-size:14px;color:var(--text-mid);line-height:1.5">${desc}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div class="divider"></div>

    <!-- MINI LEADERBOARD PREVIEW -->
    <div class="section">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:28px">
        <div>
          <div class="sec-title" style="margin-bottom:4px">TOP <span class="p">JOUEURS</span></div>
          <div class="sec-sub" style="margin-bottom:0">Classement mensuel · Toutes plateformes</div>
        </div>
        <button class="btn btn-green btn-sm" onclick="Router.go('leaderboard')">Voir tout →</button>
      </div>
      <div id="home-lb"><div class="loading"><span class="spinner"></span>Chargement...</div></div>
    </div>

    <div class="divider"></div>

    <!-- CTA BOTTOM -->
    ${!Auth.isLoggedIn() ? `
    <div style="text-align:center;padding:70px 36px">
      <div class="sec-title">PRÊT À <span class="g">REJOINDRE</span> ?</div>
      <p style="color:var(--text-mid);font-size:15px;margin:14px 0 30px;max-width:500px;margin-left:auto;margin-right:auto">
        Crée ton compte, lie tes casinos, et commence à accumuler des points dès ce soir.
      </p>
      <button class="btn btn-purple" onclick="Router.go('register')">Créer mon compte gratuitement</button>
    </div>
    ` : ''}
  `;

  // Load mini leaderboard
  API.leaderboard('all', 'month').then(data => {
    const top5 = data.leaderboard.slice(0, 5);
    if (!top5.length) { document.getElementById('home-lb').innerHTML = '<div class="empty">Aucune donnée</div>'; return; }
    const max = top5[0]?.totalWagered || 1;
    document.getElementById('home-lb').innerHTML = `
      <div class="lb-rows" data-c="ezz">
        ${top5.map((p, i) => {
          const rank = i + 1;
          const pct = Math.round((p.totalWagered / max) * 100);
          return `<div class="lb-row ${rank<=3?'r'+rank:''}" style="animation-delay:${i*0.07}s">
            <div class="rank-n">${rank===1?'♛':rank}</div>
            <div><div class="player-n">${p.username}</div></div>
            <div class="num-r wager-r">${fmtEur(p.totalWagered)}</div>
            <div class="prog-wrap"><div class="prog-bar"><div class="prog-fill" style="width:0%" data-pct="${pct}"></div></div><span class="pct-t">${pct}%</span></div>
            <div class="num-r prize-pos">${fmtEur(p.prize)}</div>
          </div>`;
        }).join('')}
      </div>`;
    setTimeout(() => {
      document.querySelectorAll('#home-lb .prog-fill').forEach(el => el.style.width = el.dataset.pct + '%');
    }, 100);
  }).catch(() => {
    document.getElementById('home-lb').innerHTML = '<div class="empty">Données non disponibles</div>';
  });
};
