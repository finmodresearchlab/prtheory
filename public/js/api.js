// ── API wrapper ──────────────────────────────────────────────────────────────
const API = {
  base: '/api',

  _headers() {
    const h = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('prt_token');
    if (token) h['Authorization'] = 'Bearer ' + token;
    return h;
  },

  async _req(method, path, body) {
    try {
      const res = await fetch(this.base + path, {
        method,
        headers: this._headers(),
        body: body ? JSON.stringify(body) : undefined
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur serveur');
      return data;
    } catch (err) {
      throw err;
    }
  },

  get:    (path)       => API._req('GET',    path),
  post:   (path, body) => API._req('POST',   path, body),
  patch:  (path, body) => API._req('PATCH',  path, body),
  delete: (path)       => API._req('DELETE', path),

  // Auth
  register: (data) => API.post('/auth/register', data),
  login:    (data) => API.post('/auth/login', data),

  // User
  me:            ()         => API.get('/user/me'),
  linkCasino:    (data)     => API.post('/user/casino', data),
  unlinkCasino:  (casino)   => API.delete('/user/casino/' + casino),
  myOrders:      ()         => API.get('/user/orders'),
  redeem:        (itemId)   => API.post('/user/redeem', { itemId }),

  // Leaderboard
  leaderboard: (casino) => API.get('/leaderboard' + (casino ? '?casino=' + casino : '')),

  // Shop
  shop: () => API.get('/shop'),

  // Admin
  admin: {
    users:      ()               => API.get('/admin/users'),
    updateStats:(id, body)       => API.patch('/admin/users/' + id + '/stats', body),
    verify:     (id, casino)     => API.patch('/admin/users/' + id + '/verify', { casino }),
    orders:     ()               => API.get('/admin/orders'),
    fulfillOrder:(id, note)      => API.patch('/admin/orders/' + id, { status:'fulfilled', note }),
  }
};
