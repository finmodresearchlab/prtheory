const router = require('express').Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Order = require('../models/Order');
const ShopItem = require('../models/ShopItem');

// GET /api/user/me — profil complet
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/user/casino — lier un pseudo casino
router.post('/casino', auth, async (req, res) => {
  try {
    const { casino, pseudo } = req.body;
    if (!casino || !pseudo)
      return res.status(400).json({ error: 'Casino et pseudo requis' });

    const validCasinos = ['ezz', 'mystake', 'stake'];
    if (!validCasinos.includes(casino))
      return res.status(400).json({ error: 'Casino invalide' });

    const user = await User.findById(req.user._id);

    // Retirer l'ancien compte pour ce casino s'il existe
    user.casinoAccounts = user.casinoAccounts.filter(a => a.casino !== casino);
    user.casinoAccounts.push({ casino, pseudo, totalWagered: 0, totalDeposited: 0, verified: false });

    await user.save();
    res.json({ message: 'Compte lié avec succès', casinoAccounts: user.casinoAccounts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/user/casino/:casino — délier un casino
router.delete('/casino/:casino', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.casinoAccounts = user.casinoAccounts.filter(a => a.casino !== req.params.casino);
    await user.save();
    res.json({ message: 'Compte délié', casinoAccounts: user.casinoAccounts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/user/orders — historique commandes boutique
router.get('/orders', auth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('item', 'name image cost category')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/user/redeem — acheter un item boutique
router.post('/redeem', auth, async (req, res) => {
  try {
    const { itemId } = req.body;
    const user = await User.findById(req.user._id);
    const item = await ShopItem.findById(itemId);

    if (!item || !item.active)
      return res.status(404).json({ error: 'Article introuvable ou indisponible' });
    if (item.stock === 0)
      return res.status(409).json({ error: 'Stock épuisé' });
    if (user.points < item.cost)
      return res.status(402).json({ error: `Points insuffisants (${user.points} pts / ${item.cost} requis)` });

    // Déduction
    user.points -= item.cost;
    user.pointsSpent += item.cost;
    await user.save();

    // Décrémenter stock si limité
    if (item.stock > 0) {
      item.stock -= 1;
      await item.save();
    }

    const order = await Order.create({
      user: user._id,
      item: item._id,
      itemName: item.name,
      cost: item.cost
    });

    res.json({ message: 'Achat confirmé !', order, pointsLeft: user.points });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
