const mongoose = require('mongoose');

const ShopItemSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  description: { type: String, default: '' },
  category:    { type: String, enum: ['cash', 'bonus', 'merch', 'experience', 'other'], default: 'other' },
  cost:        { type: Number, required: true, min: 1 },    // en points
  stock:       { type: Number, default: -1 },               // -1 = illimité
  image:       { type: String, default: '' },               // emoji ou URL
  active:      { type: Boolean, default: true },
  featured:    { type: Boolean, default: false },
  createdAt:   { type: Date, default: Date.now }
});

module.exports = mongoose.model('ShopItem', ShopItemSchema);
