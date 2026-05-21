const jwt = require('jsonwebtoken');
const pool = require('../db');

async function getCasinoAccounts(userId) {
  const { rows } = await pool.query(
    `SELECT casino, username, verified, total_wagered AS "totalWagered", total_deposited AS "totalDeposited"
     FROM casino_accounts WHERE user_id = $1 ORDER BY casino`,
    [userId]
  );
  return rows;
}

module.exports = async (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ error: 'Non authentifié' });

  try {
    const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    const { rows } = await pool.query(
      `SELECT id, username, email, role, points, total_points AS "totalPoints", created_at AS "createdAt"
       FROM users WHERE id = $1`,
      [decoded.id]
    );
    if (!rows[0]) return res.status(401).json({ error: 'Utilisateur introuvable' });
    req.user = { ...rows[0], casinoAccounts: await getCasinoAccounts(rows[0].id) };
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Token invalide' });
  }
};
