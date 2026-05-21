const mongoose = require('mongoose');

const redemptionSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  item:     { type: mongoose.Schema.Types.ObjectId, ref: 'ShopItem', required: true },
  cost:     { type: Number, required: true },
  status:   { type: String, enum: ['pending', 'delivered', 'cancelled'], default: 'pending' },
  note:     { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Redemption', redemptionSchema);
