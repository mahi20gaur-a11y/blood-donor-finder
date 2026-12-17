const mongoose = require('mongoose');
const { BLOOD_GROUPS } = require('../utils/blood');
const { normalizePhone } = require('../utils/phone');

const donorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    name: {
      type: String,
      required: [true, 'Donor name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters']
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [18, 'Minimum donor age is 18'],
      max: [65, 'Maximum donor age is 65']
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: [true, 'Gender is required']
    },
    bloodGroup: {
      type: String,
      enum: BLOOD_GROUPS,
      required: [true, 'Blood group is required']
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
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: 80
    },
    state: {
      type: String,
      required: [true, 'State is required'],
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
        required: true,
        validate: {
          validator(coords) {
            return (
              Array.isArray(coords) &&
              coords.length === 2 &&
              coords[0] >= -180 &&
              coords[0] <= 180 &&
              coords[1] >= -90 &&
              coords[1] <= 90
            );
          },
          message: 'Location must be valid [longitude, latitude] coordinates'
        }
      }
    },
    lastDonationDate: {
      type: Date,
      default: null,
      validate: {
        validator(val) {
          if (!val) return true;
          return val.getTime() <= Date.now();
        },
        message: 'Last donation date cannot be in the future'
      }
    },
    isAvailable: {
      type: Boolean,
      default: true
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    hidePhone: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

donorSchema.index({ location: '2dsphere' });
donorSchema.index({ bloodGroup: 1, isAvailable: 1 });
donorSchema.index({ city: 1 });

donorSchema.pre('validate', function normalizeDonorPhone(next) {
  if (this.phone) {
    const normalized = normalizePhone(this.phone);
    if (normalized) {
      this.phone = normalized;
    }
  }
  next();
});

module.exports = mongoose.model('Donor', donorSchema);
