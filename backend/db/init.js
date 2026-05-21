const pool = require('./index');

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username VARCHAR(24) UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      points INTEGER NOT NULL DEFAULT 0,
      total_points INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS casino_accounts (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      casino TEXT NOT NULL CHECK (casino IN ('ezz', 'mystake', 'stake')),
      username TEXT NOT NULL,
      verified BOOLEAN NOT NULL DEFAULT FALSE,
      total_wagered NUMERIC NOT NULL DEFAULT 0,
      total_deposited NUMERIC NOT NULL DEFAULT 0,
      UNIQUE(user_id, casino)
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      casino TEXT NOT NULL CHECK (casino IN ('ezz', 'mystake', 'stake')),
      type TEXT NOT NULL CHECK (type IN ('wager', 'deposit')),
      amount NUMERIC NOT NULL DEFAULT 0,
      points INTEGER NOT NULL DEFAULT 0,
      note TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_transactions_casino_date ON transactions(casino, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS shop_items (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT DEFAULT '',
      image TEXT DEFAULT '',
      cost INTEGER NOT NULL,
      stock INTEGER NOT NULL DEFAULT -1,
      category TEXT NOT NULL DEFAULT 'other',
      active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS redemptions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      item_id INTEGER NOT NULL REFERENCES shop_items(id) ON DELETE CASCADE,
      cost INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      note TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const count = await pool.query('SELECT COUNT(*)::int AS count FROM shop_items');
  if (count.rows[0].count === 0) {
    await pool.query(`
      INSERT INTO shop_items (name, description, image, cost, category, stock) VALUES
      ('Cashback €5', 'Remboursement de €5 sur ton prochain dépôt EZZ Casino', '💶', 500, 'cashback', -1),
      ('Cashback €20', 'Remboursement de €20 sur ton prochain dépôt', '💵', 1800, 'cashback', -1),
      ('Free Spins x50', '50 free spins sur le slot de ton choix via EZZ Casino', '🎰', 800, 'bonus', 20),
      ('Bonus Dépôt 50%', 'Bonus 50% sur ton prochain dépôt (max €100)', '⚡', 1200, 'bonus', 10),
      ('T-Shirt PRTheory', 'T-shirt officiel PRTheory — taille au choix', '👕', 3000, 'merch', 15),
      ('Casquette PRTheory', 'Casquette snapback PRTheory édition limitée', '🧢', 2500, 'merch', 10),
      ('Accès VIP Discord', 'Rôle VIP Discord + accès salon privé streamers', '💎', 5000, 'vip', -1),
      ('Session privée', 'Participe au prochain live privé avec les streamers', '🎥', 15000, 'vip', 3)
    `);
  }
}

module.exports = initDb;
