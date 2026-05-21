const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const casinoAccountSchema = new mongoose.Schema({
  casino:    { type: String, enum: ['ezz', 'mystake', 'stake'], required: true },
  username:  { type: String, required: true, trim: true },
  verified:  { type: Boolean, default: false },
  totalWagered:  { type: Number, default: 0 },
  totalDeposited: { type: Number, default: 0 }
}, { _id: false });

const userSchema = new mongoose.Schema({
  username:     { type: String, required: true, unique: true, trim: true, minlength: 3, maxlength: 24 },
  email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:     { type: String, required: true },
  role:         { type: String, enum: ['user', 'admin'], default: 'user' },
  points:       { type: Number, default: 0 },
  totalPoints:  { type: Number, default: 0 }, // points cumulés all-time
  casinoAccounts: [casinoAccountSchema],
  createdAt:    { type: Date, default: Date.now }
});

// Hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function(plain) {
  return bcrypt.compare(plain, this.password);
};

// Points total across all casinos
userSchema.virtual('totalWagered').get(function() {
  return this.casinoAccounts.reduce((sum, a) => sum + a.totalWagered, 0);
});

module.exports = mongoose.model('User', userSchema);
