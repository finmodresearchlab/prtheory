const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  item:     { type: mongoose.Schema.Types.ObjectId, ref: 'ShopItem', required: true },
  itemName: { type: String },          // snapshot au moment de l'achat
  cost:     { type: Number },
  status:   { type: String, enum: ['pending', 'fulfilled', 'cancelled'], default: 'pending' },
  note:     { type: String, default: '' },   // info livraison admin
  createdAt:{ type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', OrderSchema);
