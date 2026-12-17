const mongoose = require('mongoose');
const { normalizePhone } = require('../utils/phone');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [80, 'Name cannot exceed 80 characters']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    validate: {
      validator(v) {
        return /^\d{10}$/.test(v);
      },
      message: 'Phone must be a valid 10-digit number'
    }
  },
  passwordHash: {
    type: String,
    required: true,
    select: false
  },
  role: {
    type: String,
    enum: ['donor', 'admin'],
    default: 'donor'
  },
  phoneVerified: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

userSchema.pre('validate', function normalizeUserPhone(next) {
  if (this.phone) {
    const normalized = normalizePhone(this.phone);
    if (normalized) {
      this.phone = normalized;
    }
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
