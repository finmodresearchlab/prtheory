require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const app = express();

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// ── Routes API ──────────────────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/user',      require('./routes/user'));
app.use('/api/leaderboard', require('./routes/leaderboard'));
app.use('/api/shop',      require('./routes/shop'));
app.use('/api/admin',     require('./routes/admin'));

// ── SPA fallback : toutes les routes → index.html ──────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ── DB + Start ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connecté');
    app.listen(PORT, () => console.log(`🚀 PRTheory running on port ${PORT}`));

    // Seed shop items si vide
    require('./seedShop');
  })
  .catch(err => {
    console.error('❌ MongoDB erreur:', err.message);
    process.exit(1);
  });
