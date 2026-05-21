const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  user:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  casino:   { type: String, enum: ['ezz', 'mystake', 'stake'], required: true },
  type:     { type: String, enum: ['wager', 'deposit'], required: true },
  amount:   { type: Number, required: true, min: 0 },
  points:   { type: Number, required: true, default: 0 },
  note:     { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

// Index pour les requêtes leaderboard
transactionSchema.index({ casino: 1, createdAt: -1 });
transactionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Transaction', transactionSchema);
