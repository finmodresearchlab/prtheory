Pages.shop = () => `
<div class="page">
  <div class="s-title">BOU<span class="grad-purple">TIQUE</span> <span class="grad-green">PRTheory</span></div>
  <div class="s-sub">Échange tes points contre des récompenses exclusives</div>

  ${Auth.isLoggedIn ? `
    <div style="background:linear-gradient(135deg,rgba(123,47,247,0.1),rgba(0,230,118,0.06));border:1px solid rgba(123,47,247,0.2);border-radius:6px;padding:14px 20px;display:flex;align-items:center;justify-content:space-between;margin-bottom:32px;flex-wrap:wrap;gap:10px">
      <div style="font-family:'Barlow Condensed',sans-serif;font-size:14px;letter-spacing:1px;color:var(--text-mid)">
        Ton solde : <span style="font-family:'Bebas Neue',sans-serif;font-size:28px;color:var(--purple-light)" id="shop-points">${Auth.user.points}</span>
        <span style="font-size:13px"> pts</span>
      </div>
      <div style="font-size:13px;color:var(--text-dim)">1€ wagéré = 1 pt · 1€ déposé = 5 pts</div>
    </div>
  ` : `
    <div style="background:var(--bg2);border:1px solid var(--border);border-radius:6px;padding:16px 20px;display:flex;align-items:center;justify-content:space-between;margin-bottom:32px;flex-wrap:wrap;gap:12px">
      <span style="font-size:14px;color:var(--text-mid)">Connecte-toi pour dépenser tes points</span>
      <button class="btn btn-purple btn-sm" onclick="showAuthModal()">Se connecter →</button>
    </div>
  `}

  <div style="display:flex;gap:8px;margin-bottom:24px;flex-wrap:wrap" id="shop-filter-bar">
    ${['all','cash','bonus','experience','merch'].map(cat => `
      <button class="btn btn-ghost btn-sm ${cat==='all'?'active':''}" data-cat="${cat}" onclick="filterShop('${cat}', this)">
        ${{all:'Tout',cash:'💸 Cash',bonus:'🎰 Bonus',experience:'⭐ Expériences',merch:'👕 Merch'}[cat]}
      </button>
    `).join('')}
  </div>

  <div class="shop-grid" id="shop-grid">
    <div class="empty-state"><div class="e-icon">⏳</div><p>Chargement...</p></div>
  </div>

  <div style="margin-top:40px;background:var(--bg2);border:1px solid var(--border);border-radius:6px;padding:20px 24px">
    <div style="font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:700;letter-spacing:3px;text-transform:uppercase;color:var(--text-dim);margin-bottom:10px">Comment ça marche</div>
    <div style="font-size:13px;color:var(--text-mid);line-height:1.8">
      Après ton achat, l'équipe PRTheory traite ta commande sous <strong style="color:var(--text)">24-48h</strong>. 
      Les bonus casino sont crédités directement sur ton compte. Le cash est envoyé par virement. 
      Retrouve l'historique de tes commandes dans <strong style="color:var(--text)">Mon compte → Commandes</strong>.
    </div>
  </div>
</div>
`;

let _shopItems = [];
let _shopFilter = 'all';

Pages.shop_init = async () => {
  try {
    _shopItems = await API.shop();
    renderShop();
  } catch {
    document.getElementById('shop-grid').innerHTML =
      '<div class="empty-state"><div class="e-icon">⚠️</div><p>Erreur de chargement</p></div>';
  }
};

function filterShop(cat, btn) {
  _shopFilter = cat;
  document.querySelectorAll('#shop-filter-bar .btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderShop();
}

function renderShop() {
  const grid = document.getElementById('shop-grid');
  if (!grid) return;

  const items = _shopFilter === 'all' ? _shopItems : _shopItems.filter(i => i.category === _shopFilter);

  if (!items.length) {
    grid.innerHTML = '<div class="empty-state"><div class="e-icon">🛒</div><p>Aucun article dans cette catégorie</p></div>';
    return;
  }

  grid.innerHTML = items.map(item => {
    const canAfford = Auth.isLoggedIn && Auth.user.points >= item.cost;
    const outOfStock = item.stock === 0;
    return `
    <div class="shop-item ${item.featured ? 'featured' : ''}">
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div class="item-emoji">${item.image || '🎁'}</div>
        ${item.featured ? '<span class="tag tag-purple">⭐ Vedette</span>' : ''}
      </div>
      <div>
        <div class="item-cat">${{cash:'💸 Cash',bonus:'🎰 Bonus',experience:'⭐ Expérience',merch:'👕 Merch',other:'Autre'}[item.category] || item.category}</div>
        <div class="item-name">${item.name}</div>
      </div>
      <div class="item-desc">${item.description}</div>
      <div class="item-footer">
        <div>
          <div class="item-cost">${item.cost.toLocaleString('fr-FR')} pts</div>
          <div class="item-stock">${item.stock === -1 ? 'Stock illimité' : item.stock === 0 ? '❌ Épuisé' : `${item.stock} restants`}</div>
        </div>
        ${Auth.isLoggedIn
          ? `<button class="btn btn-sm ${canAfford && !outOfStock ? 'btn-purple' : 'btn-ghost'}"
               ${!canAfford || outOfStock ? 'disabled' : ''}
               onclick="redeemItem('${item._id}', '${item.name}', ${item.cost})">
               ${outOfStock ? 'Épuisé' : canAfford ? 'Acheter' : `Il te manque ${(item.cost - Auth.user.points).toLocaleString('fr-FR')} pts`}
             </button>`
          : `<button class="btn btn-ghost btn-sm" onclick="showAuthModal()">Se connecter</button>`
        }
      </div>
    </div>`;
  }).join('');
}

async function redeemItem(itemId, name, cost) {
  if (!confirm(`Confirmes-tu l'achat de "${name}" pour ${cost.toLocaleString('fr-FR')} points ?`)) return;
  try {
    const { pointsLeft } = await API.redeem(itemId);
    Auth.updateUser({ points: pointsLeft });
    const sp = document.getElementById('shop-points');
    if (sp) sp.textContent = pointsLeft;
    toast(`"${name}" acheté ! L'équipe va traiter ta commande sous 48h 🎉`, 'success');
    renderShop();
  } catch (e) {
    toast(e.message, 'error');
  }
}
