const router = require('express').Router();
const auth  = require('../middleware/auth');
const admin = require('../middleware/admin');
const User  = require('../models/User');
const ShopItem = require('../models/ShopItem');
const Order = require('../models/Order');

// Toutes les routes admin nécessitent auth + admin
router.use(auth, admin);

// ── USERS ────────────────────────────────────────────────────────────────────

// GET /api/admin/users — liste tous les users
router.get('/users', async (req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  res.json(users);
});

// PATCH /api/admin/users/:id/stats — mise à jour wager/depot d'un user sur un casino
// Body: { casino: 'ezz', totalWagered: 5000, totalDeposited: 500 }
router.patch('/users/:id/stats', async (req, res) => {
  try {
    const { casino, totalWagered, totalDeposited } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User introuvable' });

    const acc = user.casinoAccounts.find(a => a.casino === casino);
    if (!acc) return res.status(404).json({ error: `Aucun compte ${casino} lié` });

    if (totalWagered  !== undefined) acc.totalWagered  = totalWagered;
    if (totalDeposited!== undefined) acc.totalDeposited = totalDeposited;

    // Recalcul des points
    user.recalcPoints();
    await user.save();

    res.json({ message: 'Stats mises à jour', user: { username: user.username, points: user.points, casinoAccounts: user.casinoAccounts } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/admin/users/:id/verify — vérifier un compte casino
router.patch('/users/:id/verify', async (req, res) => {
  try {
    const { casino } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User introuvable' });
    const acc = user.casinoAccounts.find(a => a.casino === casino);
    if (!acc) return res.status(404).json({ error: 'Compte casino introuvable' });
    acc.verified = true;
    await user.save();
    res.json({ message: 'Compte vérifié' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/admin/users/:id/role — passer en admin
router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── SHOP ─────────────────────────────────────────────────────────────────────

// POST /api/admin/shop — créer un item
router.post('/shop', async (req, res) => {
  try {
    const item = await ShopItem.create(req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/admin/shop/:id — modifier un item
router.patch('/shop/:id', async (req, res) => {
  try {
    const item = await ShopItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(item);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/admin/shop/:id — supprimer un item
router.delete('/shop/:id', async (req, res) => {
  try {
    await ShopItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item supprimé' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── ORDERS ───────────────────────────────────────────────────────────────────

// GET /api/admin/orders — toutes les commandes en attente
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find({ status: 'pending' })
      .populate('user', 'username email')
      .populate('item', 'name category')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/admin/orders/:id — changer statut d'une commande
router.patch('/orders/:id', async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findByIdAndUpdate(req.params.id, { status, note }, { new: true });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
