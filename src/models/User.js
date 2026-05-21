const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const CasinoAccountSchema = new mongoose.Schema({
  casino:    { type: String, enum: ['ezz', 'mystake', 'stake'], required: true },
  pseudo:    { type: String, required: true, trim: true },
  // Stats mises à jour manuellement par admin ou via API casino
  totalWagered:  { type: Number, default: 0 },
  totalDeposited:{ type: Number, default: 0 },
  verified:      { type: Boolean, default: false }
}, { _id: false });

const UserSchema = new mongoose.Schema({
  username: {
    type: String, required: true, unique: true,
    trim: true, minlength: 3, maxlength: 20
  },
  email: {
    type: String, required: true, unique: true,
    lowercase: true, trim: true
  },
  password: { type: String, required: true, minlength: 6 },

  // Pseudos liés par casino (max 1 par casino)
  casinoAccounts: [CasinoAccountSchema],

  // Points système
  points:        { type: Number, default: 0 },
  pointsSpent:   { type: Number, default: 0 },
  pointsEarned:  { type: Number, default: 0 },

  // Rang / statut
  role: { type: String, enum: ['user', 'admin'], default: 'user' },

  // Méta
  createdAt: { type: Date, default: Date.now },
  lastLogin:  { type: Date, default: Date.now }
}, { timestamps: true });

// Hash password avant save
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

UserSchema.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password);
};

// Recalcule les points depuis les stats casino
// Règle : 1€ wagéré = 1 pt · 1€ déposé = 5 pts
UserSchema.methods.recalcPoints = function() {
  let earned = 0;
  for (const acc of this.casinoAccounts) {
    earned += Math.floor(acc.totalWagered);
    earned += Math.floor(acc.totalDeposited * 5);
  }
  const delta = earned - this.pointsEarned;
  this.pointsEarned = earned;
  this.points = Math.max(0, this.points + delta);
  return this;
};

// Totaux agrégés
UserSchema.virtual('totalWagered').get(function() {
  return this.casinoAccounts.reduce((s, a) => s + a.totalWagered, 0);
});

UserSchema.virtual('totalDeposited').get(function() {
  return this.casinoAccounts.reduce((s, a) => s + a.totalDeposited, 0);
});

module.exports = mongoose.model('User', UserSchema);
