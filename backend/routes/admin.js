const router = require('express').Router();
const adminAuth = require('../middleware/admin');
const pool = require('../db');

router.post('/transaction', adminAuth, async (req, res) => {
  try {
    const { userIdentifier, casino, type, amount, note = '' } = req.body;
    if (!userIdentifier || !casino || !type || !amount) return res.status(400).json({ error: 'Champs manquants' });
    const u = await pool.query('SELECT id, username FROM users WHERE username=$1 OR email=$1', [userIdentifier]);
    if (!u.rows[0]) return res.status(404).json({ error: 'Utilisateur introuvable' });
    const points = type === 'deposit' ? Math.floor(Number(amount) * 2) : Math.floor(Number(amount));
    const tx = await pool.query(`INSERT INTO transactions (user_id, casino, type, amount, points, note) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id AS "_id", casino, type, amount::float AS amount, points`, [u.rows[0].id, casino, type, amount, points, note]);
    await pool.query(`UPDATE users SET points=points+$1, total_points=total_points+$1 WHERE id=$2`, [points, u.rows[0].id]);
    await pool.query(
      `INSERT INTO casino_accounts (user_id, casino, username, total_wagered, total_deposited) VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (user_id, casino) DO UPDATE SET
       total_wagered = casino_accounts.total_wagered + EXCLUDED.total_wagered,
       total_deposited = casino_accounts.total_deposited + EXCLUDED.total_deposited`,
      [u.rows[0].id, casino, u.rows[0].username, type === 'wager' ? amount : 0, type === 'deposit' ? amount : 0]
    );
    const refreshed = await pool.query('SELECT username, points FROM users WHERE id=$1', [u.rows[0].id]);
    res.json({ transaction: tx.rows[0], user: refreshed.rows[0] });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/transaction/bulk', adminAuth, async (req, res) => {
  const results = [];
  for (const t of (req.body.transactions || [])) {
    try {
      const fakeReq = { body: { ...t, userIdentifier: t.userIdentifier } };
      const u = await pool.query('SELECT id, username FROM users WHERE username=$1 OR email=$1', [t.userIdentifier]);
      if (!u.rows[0]) { results.push({ error: `User not found: ${t.userIdentifier}` }); continue; }
      const points = t.type === 'deposit' ? Math.floor(Number(t.amount) * 2) : Math.floor(Number(t.amount));
      await pool.query(`INSERT INTO transactions (user_id, casino, type, amount, points) VALUES ($1,$2,$3,$4,$5)`, [u.rows[0].id, t.casino, t.type, t.amount, points]);
      await pool.query(`UPDATE users SET points=points+$1, total_points=total_points+$1 WHERE id=$2`, [points, u.rows[0].id]);
      results.push({ ok: true, username: u.rows[0].username, points });
    } catch(e) { results.push({ error: e.message }); }
  }
  res.json({ results });
});

router.get('/users', adminAuth, async (req, res) => {
  const { rows } = await pool.query(`SELECT id AS "_id", username, email, role, points, total_points AS "totalPoints", created_at AS "createdAt" FROM users ORDER BY total_points DESC`);
  res.json(rows);
});

router.post('/shop/item', adminAuth, async (req, res) => {
  try {
    const { name, description='', image='', cost, stock=-1, category='other', active=true } = req.body;
    const { rows } = await pool.query(`INSERT INTO shop_items (name, description, image, cost, stock, category, active) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id AS "_id", *`, [name, description, image, cost, stock, category, active]);
    res.status(201).json(rows[0]);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

router.put('/shop/item/:id', adminAuth, async (req, res) => {
  const fields = ['name','description','image','cost','stock','category','active'];
  const sets = [], vals = [];
  fields.forEach(f => { if (req.body[f] !== undefined) { vals.push(req.body[f]); sets.push(`${f}=$${vals.length}`); } });
  if (!sets.length) return res.status(400).json({ error: 'Aucun champ à modifier' });
  vals.push(req.params.id);
  const { rows } = await pool.query(`UPDATE shop_items SET ${sets.join(', ')} WHERE id=$${vals.length} RETURNING id AS "_id", *`, vals);
  res.json(rows[0]);
});

router.get('/redemptions', adminAuth, async (req, res) => {
  const { rows } = await pool.query(
    `SELECT r.id AS "_id", r.cost, r.status, r.note, r.created_at AS "createdAt",
            json_build_object('username', u.username, 'email', u.email) AS "user",
            json_build_object('name', s.name, 'image', s.image, 'category', s.category) AS item
     FROM redemptions r JOIN users u ON u.id=r.user_id JOIN shop_items s ON s.id=r.item_id
     WHERE r.status='pending' ORDER BY r.created_at DESC`
  );
  res.json(rows);
});

router.put('/redemptions/:id', adminAuth, async (req, res) => {
  const { rows } = await pool.query(`UPDATE redemptions SET status=$1 WHERE id=$2 RETURNING id AS "_id", status`, [req.body.status, req.params.id]);
  res.json(rows[0]);
});

router.post('/seed-shop', adminAuth, async (req, res) => {
  await pool.query('DELETE FROM shop_items');
  await require('../db/init')();
  res.json({ seeded: true });
});
module.exports = router;
