Pages.shop = function(app) {
  app.innerHTML = `
    <div class="section">
      <div class="sec-title">LA <span class="p">BOUTIQUE</span></div>
      <div class="sec-sub">Échange tes points contre des récompenses exclusives</div>

      ${Auth.isLoggedIn()
        ? `<div class="points-bar">
            <div>
              <div class="points-bar-val">${(Auth.getUser()?.points||0).toLocaleString('fr-FR')} pts</div>
              <div class="points-bar-label">Mes points disponibles</div>
            </div>
            <div class="points-bar-hint">1 pt = €1 wagéré · 2 pts = €1 déposé</div>
            <button class="btn btn-ghost btn-sm" onclick="Router.go('dashboard')">Voir mes échanges</button>
           </div>`
        : `<div style="background:var(--bg2);border:1px solid var(--border-purple);border-radius:6px;padding:16px 20px;margin-bottom:24px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
            <span style="color:var(--text-mid);font-size:14px">Connecte-toi pour accéder à tes points et échanger</span>
            <div style="display:flex;gap:8px">
              <button class="btn btn-ghost btn-sm" onclick="Router.go('login')">Connexion</button>
              <button class="btn btn-purple btn-sm" onclick="Router.go('register')">S'inscrire</button>
            </div>
           </div>`
      }

      <div class="shop-grid" id="shop-grid">
        <div class="loading"><span class="spinner"></span>Chargement...</div>
      </div>
    </div>
  `;

  API.shopItems().then(items => {
    if (!items.length) {
      document.getElementById('shop-grid').innerHTML = '<div class="empty">La boutique arrive bientôt !</div>';
      return;
    }
    const userPts = Auth.getUser()?.points || 0;
    document.getElementById('shop-grid').innerHTML = items.map(item => {
      const canAfford = Auth.isLoggedIn() && userPts >= item.cost;
      const catClass = `shop-cat-${item.category}`;
      return `
        <div class="shop-card" style="${!canAfford && Auth.isLoggedIn() ? 'opacity:0.6' : ''}">
          <div class="shop-cat-badge ${catClass}">${item.category}</div>
          <div class="shop-card-img">${item.image || '🎁'}</div>
          <div class="shop-card-body">
            <div class="shop-card-name">${item.name}</div>
            <div class="shop-card-desc">${item.description}</div>
            <div class="shop-card-foot">
              <div>
                <div class="shop-cost">${item.cost.toLocaleString('fr-FR')} pts</div>
                <div class="shop-stock">${item.stock === -1 ? '∞ disponible' : item.stock > 0 ? `${item.stock} restants` : '⚠ Épuisé'}</div>
              </div>
              ${item.stock !== 0
                ? Auth.isLoggedIn()
                  ? `<button class="btn btn-sm ${canAfford ? 'btn-purple' : 'btn-ghost'}"
                       onclick="shopRedeem('${item._id}', '${item.name}', ${item.cost})"
                       ${canAfford ? '' : 'disabled style="cursor:not-allowed"'}>
                       ${canAfford ? 'Échanger' : 'Manque de pts'}
                     </button>`
                  : `<button class="btn btn-sm btn-ghost" onclick="Router.go('login')">Connexion</button>`
                : `<button class="btn btn-sm btn-ghost" disabled style="cursor:not-allowed">Épuisé</button>`
              }
            </div>
          </div>
        </div>`;
    }).join('');
  }).catch(err => {
    document.getElementById('shop-grid').innerHTML = `<div class="empty">Erreur : ${err.message}</div>`;
  });

  window.shopRedeem = function(itemId, itemName, cost) {
    const user = Auth.getUser();
    if (!user) return Router.go('login');

    Modal.open(`
      <button class="modal-close" onclick="Modal.close()">✕</button>
      <div class="modal-title">CONFIRMER L'ÉCHANGE</div>
      <p style="color:var(--text-mid);font-size:14px;margin-bottom:20px">
        Tu vas échanger <strong style="color:var(--purple-light)">${cost.toLocaleString('fr-FR')} points</strong> contre :<br>
        <strong>${itemName}</strong>
      </p>
      <p style="color:var(--text-mid);font-size:13px;margin-bottom:24px">
        Points restants après échange : <strong style="color:var(--green)">${(user.points - cost).toLocaleString('fr-FR')} pts</strong>
      </p>
      <div style="display:flex;gap:10px">
        <button class="btn btn-ghost btn-sm" onclick="Modal.close()">Annuler</button>
        <button class="btn btn-purple" id="confirm-redeem-btn" onclick="doRedeem('${itemId}')">Confirmer l'échange</button>
      </div>
    `);
  };

  window.doRedeem = async function(itemId) {
    const btn = document.getElementById('confirm-redeem-btn');
    btn.textContent = '...';
    btn.disabled = true;
    try {
      const data = await API.redeem({ itemId });
      Auth.updateUser({ points: data.remainingPoints });
      Modal.close();
      toast('Échange effectué ! Vérifie tes récompenses dans le dashboard.', 'success');
      // Refresh page
      Pages.shop(app);
    } catch (err) {
      btn.textContent = 'Confirmer';
      btn.disabled = false;
      toast(err.message, 'error');
    }
  };
};
