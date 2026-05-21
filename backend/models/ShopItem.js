const mongoose = require('mongoose');

const shopItemSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  description: { type: String, default: '' },
  image:       { type: String, default: '' }, // URL ou emoji
  cost:        { type: Number, required: true, min: 1 },
  stock:       { type: Number, default: -1 }, // -1 = illimité
  category:    { type: String, enum: ['cashback', 'bonus', 'merch', 'vip', 'other'], default: 'other' },
  active:      { type: Boolean, default: true },
  createdAt:   { type: Date, default: Date.now }
});

module.exports = mongoose.model('ShopItem', shopItemSchema);
