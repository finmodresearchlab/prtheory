const router = require('express').Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const pool = require('../db');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });
async function casinoAccounts(userId) {
  const { rows } = await pool.query(
    `SELECT casino, username, verified, total_wagered AS "totalWagered", total_deposited AS "totalDeposited" FROM casino_accounts WHERE user_id=$1`,
    [userId]
  );
  return rows;
}

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) return res.status(400).json({ error: 'Tous les champs sont requis' });
    if (password.length < 8) return res.status(400).json({ error: 'Mot de passe trop court (8 caractères min)' });

    const exists = await pool.query('SELECT id FROM users WHERE email=$1 OR username=$2', [email.toLowerCase(), username]);
    if (exists.rows.length) return res.status(409).json({ error: 'Email ou pseudo déjà utilisé' });

    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      `INSERT INTO users (username, email, password) VALUES ($1,$2,$3)
       RETURNING id, username, email, points, total_points AS "totalPoints", role`,
      [username.trim(), email.toLowerCase().trim(), hash]
    );
    res.status(201).json({ token: sign(rows[0].id), user: { ...rows[0], casinoAccounts: [] } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { rows } = await pool.query('SELECT * FROM users WHERE email=$1', [email.toLowerCase().trim()]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password))) return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    res.json({
      token: sign(user.id),
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        points: user.points,
        totalPoints: user.total_points,
        role: user.role,
        casinoAccounts: await casinoAccounts(user.id)
      }
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
module.exports = router;
