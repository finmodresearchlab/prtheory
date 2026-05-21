const router = require('express').Router();
const auth = require('../middleware/auth');
const pool = require('../db');

router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT id AS "_id", name, description, image, cost, stock, category, active, created_at AS "createdAt" FROM shop_items WHERE active=true ORDER BY cost ASC`);
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/redeem', auth, async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const itemRes = await client.query('SELECT * FROM shop_items WHERE id=$1 FOR UPDATE', [req.body.itemId]);
    const item = itemRes.rows[0];
    if (!item || !item.active) throw new Error('Item introuvable');
    if (item.stock === 0) throw new Error('Stock épuisé');
    const userRes = await client.query('SELECT points FROM users WHERE id=$1 FOR UPDATE', [req.user.id]);
    if (userRes.rows[0].points < item.cost) throw new Error('Points insuffisants');
    await client.query('UPDATE users SET points = points - $1 WHERE id=$2', [item.cost, req.user.id]);
    if (item.stock > 0) await client.query('UPDATE shop_items SET stock = stock - 1 WHERE id=$1', [item.id]);
    const r = await client.query(`INSERT INTO redemptions (user_id, item_id, cost) VALUES ($1,$2,$3) RETURNING id AS "_id", cost, status, created_at AS "createdAt"`, [req.user.id, item.id, item.cost]);
    const points = await client.query('SELECT points FROM users WHERE id=$1', [req.user.id]);
    await client.query('COMMIT');
    res.json({ redemption: { ...r.rows[0], item: { name: item.name } }, remainingPoints: points.rows[0].points });
  } catch (err) { await client.query('ROLLBACK'); res.status(400).json({ error: err.message }); }
  finally { client.release(); }
});

router.get('/my-redemptions', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT r.id AS "_id", r.cost, r.status, r.note, r.created_at AS "createdAt",
              json_build_object('name', s.name, 'image', s.image, 'category', s.category) AS item
       FROM redemptions r JOIN shop_items s ON s.id=r.item_id
       WHERE r.user_id=$1 ORDER BY r.created_at DESC`, [req.user.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});
module.exports = router;
