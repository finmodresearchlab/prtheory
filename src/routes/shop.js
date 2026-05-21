const router = require('express').Router();
const ShopItem = require('../models/ShopItem');

// GET /api/shop — liste des articles actifs
router.get('/', async (req, res) => {
  try {
    const items = await ShopItem.find({ active: true }).sort({ featured: -1, cost: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
