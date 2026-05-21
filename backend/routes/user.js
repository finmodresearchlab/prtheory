const router = require('express').Router();
const auth = require('../middleware/auth');
const pool = require('../db');

router.get('/me', auth, async (req, res) => res.json(req.user));

router.get('/stats', auth, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT casino, type, amount FROM transactions WHERE user_id=$1', [req.user.id]);
    const byC = { ezz: { wager: 0, deposit: 0 }, mystake: { wager: 0, deposit: 0 }, stake: { wager: 0, deposit: 0 } };
    rows.forEach(t => { if (byC[t.casino]) byC[t.casino][t.type] += Number(t.amount); });
    res.json({ byC, totalWagered: rows.filter(t => t.type === 'wager').reduce((s,t)=>s+Number(t.amount),0), points: req.user.points, totalPoints: req.user.totalPoints });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/transactions', auth, async (req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id AS "_id", casino, type, amount::float AS amount, points, note, created_at AS "createdAt"
       FROM transactions WHERE user_id=$1 ORDER BY created_at DESC LIMIT 50`, [req.user.id]
    );
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.put('/casino-accounts', auth, async (req, res) => {
  try {
    const { casino, username } = req.body;
    if (!['ezz','mystake','stake'].includes(casino)) return res.status(400).json({ error: 'Casino invalide' });
    if (!username || username.trim().length < 2) return res.status(400).json({ error: 'Pseudo trop court' });
    await pool.query(
      `INSERT INTO casino_accounts (user_id, casino, username) VALUES ($1,$2,$3)
       ON CONFLICT (user_id, casino) DO UPDATE SET username=EXCLUDED.username`,
      [req.user.id, casino, username.trim()]
    );
    const { rows } = await pool.query(`SELECT casino, username, verified, total_wagered AS "totalWagered", total_deposited AS "totalDeposited" FROM casino_accounts WHERE user_id=$1`, [req.user.id]);
    res.json({ casinoAccounts: rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/casino-accounts/:casino', auth, async (req, res) => {
  try {
    await pool.query('DELETE FROM casino_accounts WHERE user_id=$1 AND casino=$2', [req.user.id, req.params.casino]);
    const { rows } = await pool.query(`SELECT casino, username, verified, total_wagered AS "totalWagered", total_deposited AS "totalDeposited" FROM casino_accounts WHERE user_id=$1`, [req.user.id]);
    res.json({ casinoAccounts: rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
module.exports = router;
