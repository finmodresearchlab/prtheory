Pages.leaderboard = function(app) {
  let currentCasino = 'ezz';
  let currentPeriod = 'month';

  const PRIZES = {
    ezz:     { week: 575,  month: 2300,  alltime: 8650 },
    mystake: { week: 400,  month: 1800,  alltime: 6200 },
    stake:   { week: 750,  month: 3200,  alltime: 11400 },
    all:     { week: 1725, month: 7300,  alltime: 26250 },
  };

  app.innerHTML = `
    <div class="section">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;margin-bottom:32px">
        <div>
          <div class="sec-title">WAGER <span class="g">LEADERBOARD</span></div>
          <div class="sec-sub" style="margin-bottom:0">Classement live · Mis à jour chaque heure</div>
        </div>
        <div class="nav-live"><span class="ldot"></span>Classement actif</div>
      </div>

      <!-- Casino tabs -->
      <div class="lb-tabs">
        <button class="lb-tab active" data-c="ezz"     onclick="lbSwitch('ezz')">EZZ.Casino</button>
        <button class="lb-tab"        data-c="mystake" onclick="lbSwitch('mystake')">MyStake</button>
        <button class="lb-tab"        data-c="stake"   onclick="lbSwitch('stake')">Stake</button>
      </div>

      <!-- Controls -->
      <div class="lb-controls">
        <div class="period-toggle" id="period-toggle">
          <button class="pb" data-casino="ezz" data-p="week"    onclick="lbPeriod('week',this)">Semaine</button>
          <button class="pb active" data-casino="ezz" data-p="month"  onclick="lbPeriod('month',this)">Mois</button>
          <button class="pb" data-casino="ezz" data-p="alltime" onclick="lbPeriod('alltime',this)">All Time</button>
        </div>
        <div class="countdown">
          <span>Fin dans :</span>
          <div class="cvals">
            <span class="cval" id="cd-d">--</span><span class="csep">j</span>
            <span class="cval" id="cd-h">--</span><span class="csep">h</span>
            <span class="cval" id="cd-m">--</span><span class="csep">m</span>
            <span class="cval" id="cd-s">--</span><span class="csep">s</span>
          </div>
        </div>
      </div>

      <!-- Stats -->
      <div class="lb-stats" id="lb-stats"></div>

      <!-- Table head -->
      <div class="lb-head">
        <span>#</span><span>Joueur</span><span>Wagéré</span><span>Progression</span><span>Récompense</span>
      </div>
      <div class="lb-rows" id="lb-rows" data-c="ezz">
        <div class="loading"><span class="spinner"></span>Chargement...</div>
      </div>

      <!-- Prize breakdown -->
      <div style="margin-top:28px;background:var(--bg2);border:1px solid var(--border);border-radius:6px;padding:20px">
        <div style="font-family:'Barlow Condensed',sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:var(--text-dim);margin-bottom:14px">Répartition du Prize Pool</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap" id="prize-breakdown"></div>
      </div>
    </div>
  `;

  // Expose to window for onclick handlers
  window.lbSwitch = function(casino) {
    currentCasino = casino;
    document.querySelectorAll('.lb-tab').forEach(t => t.classList.toggle('active', t.dataset.c === casino));
    document.getElementById('lb-rows').dataset.c = casino;
    // Update period buttons color
    document.querySelectorAll('.pb').forEach(b => b.dataset.casino = casino);
    loadLB();
  };

  window.lbPeriod = function(period, btn) {
    currentPeriod = period;
    document.querySelectorAll('.pb').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    loadLB();
  };

  function loadLB() {
    const rows = document.getElementById('lb-rows');
    rows.innerHTML = '<div class="loading"><span class="spinner"></span>Chargement...</div>';

    API.leaderboard(currentCasino, currentPeriod).then(data => {
      const { leaderboard, meta } = data;
      const pool = PRIZES[currentCasino]?.[currentPeriod] ?? meta.prizePool;

      // Stats
      document.getElementById('lb-stats').innerHTML = `
        <div class="lb-stat">
          <div class="lb-stat-val">${fmtEur(meta.totalWagered)}</div>
          <div class="lb-stat-label">Total wagéré</div>
        </div>
        <div class="lb-stat">
          <div class="lb-stat-val">${meta.players}</div>
          <div class="lb-stat-label">Joueurs</div>
        </div>
        <div class="lb-stat">
          <div class="lb-stat-val">${fmtEur(pool)}</div>
          <div class="lb-stat-label">Prize Pool</div>
        </div>`;

      // Prize breakdown
      const pcts = [40, 25, 15, 8, 5, 3, 2, 2];
      document.getElementById('prize-breakdown').innerHTML = pcts.map((pct, i) => `
        <div style="background:var(--bg3);border-radius:4px;padding:8px 12px;text-align:center;min-width:70px">
          <div style="font-family:'Bebas Neue',sans-serif;font-size:13px;color:var(--text-dim)">TOP ${i+1}</div>
          <div style="font-family:'Bebas Neue',sans-serif;font-size:18px;color:${i===0?'var(--gold)':i===1?'#aaa':i===2?'#cd9051':'var(--text)'}">
            ${fmtEur(Math.round(pool * pct / 100))}
          </div>
        </div>
      `).join('');

      if (!leaderboard.length) {
        rows.innerHTML = '<div class="empty">Aucun joueur pour cette période — sois le premier !</div>';
        return;
      }

      const max = leaderboard[0]?.totalWagered || 1;
      rows.innerHTML = leaderboard.map((p, i) => {
        const rank = i + 1;
        const pct = Math.round((p.totalWagered / max) * 100);
        return `<div class="lb-row ${rank<=3?'r'+rank:''}" style="animation-delay:${i*0.05}s">
          <div class="rank-n">${rank===1?'♛':rank}</div>
          <div>
            <div class="player-n">${p.username}</div>
          </div>
          <div class="num-r wager-r">${fmtEur(p.totalWagered)}</div>
          <div class="prog-wrap">
            <div class="prog-bar"><div class="prog-fill" style="width:0%" data-pct="${pct}"></div></div>
            <span class="pct-t">${pct}%</span>
          </div>
          <div class="num-r ${p.prize>0?'prize-pos':'prize-zero'}">${p.prize>0?fmtEur(p.prize):'—'}</div>
        </div>`;
      }).join('');

      setTimeout(() => {
        document.querySelectorAll('#lb-rows .prog-fill').forEach(el => el.style.width = el.dataset.pct + '%');
      }, 80);
    }).catch(err => {
      rows.innerHTML = `<div class="empty">Erreur : ${err.message}</div>`;
    });
  }

  // Countdown
  function tick() {
    const now = new Date();
    const end = currentPeriod === 'week'
      ? (() => { const d = new Date(); d.setDate(d.getDate() + (7 - d.getDay())); d.setHours(0,0,0,0); return d; })()
      : new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0);
    const diff = end - now;
    if (diff <= 0) return;
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const pad = n => String(n).padStart(2,'0');
    const dEl = document.getElementById('cd-d');
    if (dEl) { dEl.textContent=pad(d); document.getElementById('cd-h').textContent=pad(h); document.getElementById('cd-m').textContent=pad(m); document.getElementById('cd-s').textContent=pad(s); }
  }

  loadLB();
  tick();
  const timer = setInterval(tick, 1000);
  // Cleanup on page change (simple approach)
  const obs = new MutationObserver(() => { if (!document.getElementById('cd-d')) { clearInterval(timer); obs.disconnect(); } });
  obs.observe(document.getElementById('app'), { childList: true });
};
