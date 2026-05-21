Pages.casinos = function(app) {
  const casinos = [
    {
      id: 'ezz', logo: 'EZZ.CASINO', badge: 'PARTENAIRE OFFICIEL', tagline: '"Le casino officiel PRTheory. Bonus exclusifs et wager race mensuel avec la communauté."',
      code: 'PRTHEORY', stars: '4.9', url: 'https://ezz.casino',
      perks: [
        ['💎', '<strong>Bonus dépôt exclusif</strong> — jusqu\'à 500€ via code PRTHEORY'],
        ['🏆', '<strong>Wager Race mensuel</strong> — pool jusqu\'à 5 000€ entre membres'],
        ['🎰', '<strong>Bonus Hunt live</strong> — ouverture en direct sur Rumble chaque soir'],
        ['⚡', '<strong>Cashback VIP 10%</strong> — hebdo pour les membres actifs PRTheory'],
        ['🎁', '<strong>Giveaways Discord</strong> — récompenses exclusives communauté'],
        ['📈', '<strong>1 point / €1 wagéré</strong> — +2 points par euro déposé'],
      ]
    },
    {
      id: 'mystake', logo: 'MYSTAKE', badge: 'PARTENAIRE #2', tagline: '"Slots, sports & crypto. Bibliothèque complète et cashback généreux pour la communauté PRTheory."',
      code: 'PRTH', stars: '4.7', url: 'https://mystake.com',
      perks: [
        ['🎰', '<strong>+5 000 slots</strong> — Pragmatic Play, Hacksaw, NoLimit City'],
        ['💰', '<strong>Cashback 15%</strong> — sur toutes les pertes de la semaine'],
        ['🏆', '<strong>Wager challenge</strong> — classement hebdo actif pour la communauté'],
        ['🔐', '<strong>Crypto accepté</strong> — BTC, ETH, USDT, BNB, + 20 autres'],
        ['⚡', '<strong>Retraits rapides</strong> — moins de 24h garanti'],
        ['📈', '<strong>1 point / €1 wagéré</strong> — +2 points par euro déposé'],
      ]
    },
    {
      id: 'stake', logo: 'STAKE.COM', badge: 'PARTENAIRE #3', tagline: '"La référence mondiale du casino en ligne. Originals uniques et rakeback VIP imbattable."',
      code: 'PRTHEORY', stars: '4.8', url: 'https://stake.com',
      perks: [
        ['🌐', '<strong>Stake Originals</strong> — Mines, Crash, Dice, Keno exclusifs'],
        ['💎', '<strong>Rakeback VIP</strong> — jusqu\'à 15% selon ton palier'],
        ['🏆', '<strong>$75K Weekly Race</strong> — course hebdo ouverte à tous'],
        ['🎲', '<strong>Live dealer</strong> — Blackjack, Baccarat, Roulette HD 24/7'],
        ['⚡', '<strong>Retraits crypto instantanés</strong> — sans limite, sans délai'],
        ['📈', '<strong>1 point / €1 wagéré</strong> — +2 points par euro déposé'],
      ]
    },
  ];

  app.innerHTML = `
    <div class="section">
      <div class="sec-title">NOS <span class="p">PARTENAIRES</span> <span class="g">CASINO</span></div>
      <div class="sec-sub">Code promo exclusif · Points doublés sur dépôts · Wager race mensuel</div>

      <div class="casinos-grid">
        ${casinos.map(c => `
          <div class="casino-card" data-c="${c.id}">
            <div class="cc-head">
              <div class="cc-logo-row">
                <div class="cc-logo">${c.logo}</div>
                <div class="cc-badge">${c.badge}</div>
              </div>
              <div class="cc-tagline">${c.tagline}</div>
              <div class="cc-code">
                <div>
                  <div class="cc-code-label">Code promo</div>
                  <div class="cc-code-val">${c.code}</div>
                </div>
                <button class="cc-copy" onclick="copyText('${c.code}',this)">Copier</button>
              </div>
            </div>
            <div class="cc-perks">
              ${c.perks.map(([ic, txt]) => `
                <div class="cc-perk"><span class="cc-perk-icon">${ic}</span><span>${txt}</span></div>
              `).join('')}
            </div>
            <div class="cc-foot">
              <button class="cc-lb-btn" onclick="Router.go('leaderboard')">Voir le classement →</button>
              <div class="cc-stars">⭐ ${c.stars} / 5</div>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Points system explainer -->
      <div style="margin-top:50px;background:var(--bg2);border:1px solid var(--border-purple);border-radius:8px;padding:28px">
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;text-align:center">
          <div>
            <div style="font-family:'Bebas Neue',sans-serif;font-size:42px;color:var(--purple-light)">1 PT</div>
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:13px;letter-spacing:3px;text-transform:uppercase;color:var(--text-mid)">Par €1 wagéré</div>
          </div>
          <div style="border-left:1px solid var(--border);border-right:1px solid var(--border)">
            <div style="font-family:'Bebas Neue',sans-serif;font-size:42px;color:var(--green)">2 PTS</div>
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:13px;letter-spacing:3px;text-transform:uppercase;color:var(--text-mid)">Par €1 déposé</div>
          </div>
          <div>
            <div style="font-family:'Bebas Neue',sans-serif;font-size:42px;color:var(--gold)">∞</div>
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:13px;letter-spacing:3px;text-transform:uppercase;color:var(--text-mid)">Cumulables à vie</div>
          </div>
        </div>
        <div style="text-align:center;margin-top:20px;font-size:13px;color:var(--text-dim)">
          Les points sont crédités manuellement chaque semaine par l'équipe PRTheory · Lie ton pseudo casino dans ton dashboard
        </div>
      </div>
    </div>
  `;
};
