const CASINO_DATA = {
  ezz: {
    name: 'EZZ.CASINO', cls: 'casino-ezz', tag: 'PARTENAIRE #1', rating: '4.9',
    tagline: 'Le casino officiel PRTheory. Bonus exclusifs et wager race mensuel.',
    code: 'PRTHEORY', link: 'https://ezz.casino',
    perks: [
      { icon:'💎', text:'<strong>Bonus dépôt exclusif</strong> — jusqu\'à 500€ offerts via code PRTHEORY' },
      { icon:'🏆', text:'<strong>Wager Race mensuel</strong> — prize pool jusqu\'à 5 000€' },
      { icon:'🎰', text:'<strong>Bonus Hunt live</strong> — ouverture en direct sur Rumble' },
      { icon:'⚡', text:'<strong>Cashback VIP</strong> — 10% hebdo pour les membres actifs' },
      { icon:'🎁', text:'<strong>Cadeaux communauté</strong> — giveaways Discord exclusifs' },
    ]
  },
  mystake: {
    name: 'MYSTAKE', cls: 'casino-mystake', tag: 'PARTENAIRE #2', rating: '4.7',
    tagline: 'Slots, sports & crypto. Dépôt instantané et support 24/7.',
    code: 'PRTH', link: 'https://mystake.com',
    perks: [
      { icon:'🎰', text:'<strong>+5000 slots</strong> — Pragmatic, Hacksaw, NoLimit City' },
      { icon:'💰', text:'<strong>Cashback 15%</strong> — sur toutes les pertes de la semaine' },
      { icon:'🏆', text:'<strong>Wager challenge</strong> — classement hebdo actif' },
      { icon:'🔐', text:'<strong>Crypto accepté</strong> — BTC, ETH, USDT, BNB' },
      { icon:'⚡', text:'<strong>Retraits rapides</strong> — moins de 24h garanti' },
    ]
  },
  stake: {
    name: 'STAKE.COM', cls: 'casino-stake', tag: 'PARTENAIRE #3', rating: '4.8',
    tagline: 'La référence mondiale. Originals, live casino et rakeback VIP.',
    code: 'PRTHEORY', link: 'https://stake.com',
    perks: [
      { icon:'🌐', text:'<strong>Stake Originals</strong> — Mines, Crash, Dice exclusifs' },
      { icon:'💎', text:'<strong>Rakeback VIP</strong> — jusqu\'à 15% selon palier' },
      { icon:'🏆', text:'<strong>Daily/Weekly Races</strong> — $75 000 en jeu chaque semaine' },
      { icon:'🎲', text:'<strong>Live dealer</strong> — Blackjack, Baccarat, Roulette HD' },
      { icon:'⚡', text:'<strong>Retraits crypto</strong> — instantanés sans limite' },
    ]
  }
};

Pages.casinos = () => `
<div class="page">
  <div class="s-title">NOS <span class="grad-purple">PARTENAIRES</span> <span class="grad-green">CASINO</span></div>
  <div class="s-sub">Code promo exclusif · Avantages streamers · Points doublés via notre plateforme</div>

  <div class="casino-grid">
    ${Object.entries(CASINO_DATA).map(([key, c]) => `
    <div class="casino-card ${c.cls}">
      <div class="casino-card-header">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
          <div class="casino-name">${c.name}</div>
          <span class="casino-tag">${c.tag}</span>
        </div>
        <div class="casino-tagline">"${c.tagline}"</div>
        <div class="code-row">
          <div>
            <div class="code-lbl">Code promo</div>
            <div class="code-val">${c.code}</div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="copyCode('${c.code}', this)">Copier</button>
        </div>
      </div>
      <div class="perk-list">
        ${c.perks.map(p => `<div class="perk"><span class="perk-icon">${p.icon}</span><span>${p.text}</span></div>`).join('')}
      </div>
      <div class="casino-footer">
        <button class="btn btn-ghost btn-sm" onclick="Router.go('leaderboard')">Voir le classement →</button>
        <span class="casino-rating">⭐ ${c.rating} / 5</span>
      </div>
    </div>
    `).join('')}
  </div>

  <div style="margin-top:50px;background:var(--bg2);border:1px solid rgba(123,47,247,0.2);border-radius:8px;padding:30px;text-align:center">
    <div style="font-family:'Bebas Neue',sans-serif;font-size:28px;letter-spacing:2px;margin-bottom:8px">
      Comment ça marche ?
    </div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-top:24px">
      ${[
        { n:'1', t:'Crée un compte', d:'Inscris-toi sur PRTheory en 30 secondes' },
        { n:'2', t:'Lie tes casinos', d:'Entre ton pseudo sur chaque casino partenaire' },
        { n:'3', t:'Joue normalement', d:'Tes wagers et dépôts sont suivis automatiquement' },
        { n:'4', t:'Échange tes points', d:'Cash, bonus, merch, expériences — à toi de choisir' },
      ].map(s => `
        <div>
          <div style="font-family:'Bebas Neue',sans-serif;font-size:40px;background:linear-gradient(135deg,var(--purple-light),var(--green));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text">${s.n}</div>
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:15px;font-weight:700;letter-spacing:1px;margin-bottom:4px">${s.t}</div>
          <div style="font-size:12px;color:var(--text-mid)">${s.d}</div>
        </div>
      `).join('')}
    </div>
    ${!Auth.isLoggedIn ? `<div style="margin-top:24px"><button class="btn btn-purple btn-lg" onclick="showAuthModal('register')">Créer mon compte gratuitement</button></div>` : ''}
  </div>
</div>
`;

Pages.casinos_init = () => {};

function copyCode(code, btn) {
  navigator.clipboard.writeText(code).then(() => {
    const orig = btn.textContent;
    btn.textContent = '✓ Copié !';
    setTimeout(() => btn.textContent = orig, 1500);
  });
}
