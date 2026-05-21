const router = require('express').Router();
const User = require('../models/User');

// GET /api/leaderboard?casino=ezz&period=month
// period: week | month | alltime (pour l'instant tous sur totalWagered car pas de date sur les stats)
router.get('/', async (req, res) => {
  try {
    const { casino } = req.query; // optionnel : filtrer par casino

    const users = await User.find({
      'casinoAccounts.0': { $exists: true } // au moins 1 compte lié
    }).select('username casinoAccounts points pointsEarned');

    let rows = users.map(u => {
      let wagered = 0, deposited = 0, pseudo = null;

      if (casino) {
        const acc = u.casinoAccounts.find(a => a.casino === casino);
        if (!acc) return null;
        wagered  = acc.totalWagered;
        deposited = acc.totalDeposited;
        pseudo   = acc.pseudo;
      } else {
        wagered  = u.casinoAccounts.reduce((s, a) => s + a.totalWagered, 0);
        deposited = u.casinoAccounts.reduce((s, a) => s + a.totalDeposited, 0);
      }

      return {
        username:  u.username,
        pseudo:    pseudo || u.username,
        wagered,
        deposited,
        points:    u.points
      };
    }).filter(Boolean);

    // Tri par wagered décroissant
    rows.sort((a, b) => b.wagered - a.wagered);

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
