const mongoose = require('mongoose');
const { BLOOD_GROUPS } = require('../utils/blood');
const { normalizePhone } = require('../utils/phone');

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const bloodRequestSchema = new mongoose.Schema(
  {
    patientName: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    bloodGroup: {
      type: String,
      enum: BLOOD_GROUPS,
      required: [true, 'Blood group is required']
    },
    hospital: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true,
      minlength: 2,
      maxlength: 150
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: 80
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
        required: true
      },
      coordinates: {
        type: [Number],
        required: true
      }
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
      validate: {
        validator(v) {
          return /^\d{10}$/.test(v);
        },
        message: 'Contact number must be a valid 10-digit number'
      }
    },
    unitsNeeded: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
      default: 1
    },
    urgency: {
      type: String,
      enum: ['critical', 'urgent', 'normal'],
      default: 'urgent'
    },
    status: {
      type: String,
      enum: ['open', 'fulfilled', 'expired'],
      default: 'open'
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + SEVEN_DAYS_MS)
    }
  },
  {
    timestamps: true
  }
);

bloodRequestSchema.index({ location: '2dsphere' });
bloodRequestSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

bloodRequestSchema.pre('validate', function normalizeRequestPhone(next) {
  if (this.contactNumber) {
    const normalized = normalizePhone(this.contactNumber);
    if (normalized) {
      this.contactNumber = normalized;
    }
  }
  next();
});

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
