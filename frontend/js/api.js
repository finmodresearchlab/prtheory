const API = (() => {
  const BASE = '/api';

  function getToken() { return localStorage.getItem('prt_token'); }

  async function req(method, path, body) {
    const headers = { 'Content-Type': 'application/json' };
    const token = getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;
    const res = await fetch(BASE + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Erreur serveur');
    return data;
  }

  return {
    // Auth
    register: (d) => req('POST', '/auth/register', d),
    login:    (d) => req('POST', '/auth/login', d),

    // User
    me:            ()  => req('GET', '/user/me'),
    stats:         ()  => req('GET', '/user/stats'),
    transactions:  ()  => req('GET', '/user/transactions'),
    linkCasino:    (d) => req('PUT', '/user/casino-accounts', d),
    unlinkCasino:  (casino) => req('DELETE', `/user/casino-accounts/${casino}`),

    // Leaderboard
    leaderboard: (casino, period) => req('GET', `/leaderboard?casino=${casino}&period=${period}`),

    // Shop
    shopItems:       ()  => req('GET', '/shop'),
    redeem:          (d) => req('POST', '/shop/redeem', d),
    myRedemptions:   ()  => req('GET', '/shop/my-redemptions'),

    // Admin
    adminAddTx:      (d) => req('POST', '/admin/transaction', d),
    adminSeedShop:   ()  => req('POST', '/admin/seed-shop', {}),
    adminUsers:      ()  => req('GET', '/admin/users'),
    adminRedemptions:()  => req('GET', '/admin/redemptions'),
    adminUpdateRdm:  (id, d) => req('PUT', `/admin/redemptions/${id}`, d),
  };
})();
