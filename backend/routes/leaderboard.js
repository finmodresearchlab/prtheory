const router = require('express').Router();
const pool = require('../db');

function startDate(period) {
  const now = new Date();
  if (period === 'week') { const d = new Date(now); d.setDate(now.getDate() - now.getDay()); d.setHours(0,0,0,0); return d; }
  if (period === 'month') return new Date(now.getFullYear(), now.getMonth(), 1);
  return new Date(0);
}

router.get('/', async (req, res) => {
  try {
    const { casino = 'all', period = 'month' } = req.query;
    const params = [startDate(period)];
    let casinoSql = '';
    if (casino && casino !== 'all') { params.push(casino); casinoSql = `AND t.casino = $2`; }
    const { rows } = await pool.query(
      `SELECT u.username, SUM(t.amount)::float AS "totalWagered", SUM(t.points)::int AS "totalPoints", u.points
       FROM transactions t JOIN users u ON u.id=t.user_id
       WHERE t.type='wager' AND t.created_at >= $1 ${casinoSql}
       GROUP BY u.id, u.username, u.points
       ORDER BY SUM(t.amount) DESC LIMIT 50`, params
    );
    const pools = { ezz:{week:575,month:2300,alltime:8650}, mystake:{week:400,month:1800,alltime:6200}, stake:{week:750,month:3200,alltime:11400}, all:{week:1725,month:7300,alltime:26250} };
    const poolAmount = pools[casino] ? (pools[casino][period] || 0) : 0;
    const prizes = [0.40,0.25,0.15,0.08,0.05,0.03,0.02,0.02];
    const leaderboard = rows.map((r,i)=>({ rank:i+1, username:r.username, totalWagered:r.totalWagered, prize:i<prizes.length ? Math.round(poolAmount*prizes[i]) : 0 }));
    res.json({ leaderboard, meta: { totalWagered: rows.reduce((s,r)=>s+r.totalWagered,0), players: rows.length, prizePool: poolAmount, period, casino } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});
module.exports = router;
