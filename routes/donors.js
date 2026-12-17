const express = require('express');
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { protect, optionalAuth } = require('../middleware/auth');
const { contactRevealLimiter } = require('../middleware/rateLimit');
const { BLOOD_GROUPS } = require('../utils/blood');
const donorController = require('../controllers/donorController');

const router = express.Router();

const bloodGroupEnum = z.enum(BLOOD_GROUPS);
const genderEnum = z.enum(['Male', 'Female', 'Other']);

const pastOrEmptyDate = z
  .union([z.string(), z.date(), z.null()])
  .optional()
  .refine(
    (val) => {
      if (!val || val === '') return true;
      const d = new Date(val);
      return !Number.isNaN(d.getTime()) && d.getTime() <= Date.now();
    },
    { message: 'Last donation date must be valid and cannot be in the future' }
  );

const createDonorSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  age: z.coerce.number().int().min(18, 'Minimum age is 18').max(65, 'Maximum age is 65'),
  gender: genderEnum,
  bloodGroup: bloodGroupEnum,
  phone: z.string().trim().min(10, 'Phone number is required').max(16),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z.string().trim().max(80).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  lastDonationDate: pastOrEmptyDate,
  isAvailable: z.boolean().optional(),
  hidePhone: z.boolean().optional()
});

const updateDonorSchema = createDonorSchema.partial();

const listQuerySchema = z.object({
  bloodGroup: bloodGroupEnum.optional(),
  city: z.string().trim().max(80).optional(),
  available: z.enum(['true', 'false']).optional(),
  eligible: z.enum(['true', 'false']).optional(),
  lat: z.string().optional(),
  lng: z.string().optional(),
  radiusKm: z.string().optional(),
  sort: z.enum(['nearest', 'recent', 'name']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional()
});

router.get('/', optionalAuth, validate({ query: listQuerySchema }), donorController.listDonors);
router.get('/me', protect, donorController.getMyDonorProfile);
router.post('/', protect, validate({ body: createDonorSchema }), donorController.createDonorProfile);
router.put('/me', protect, validate({ body: updateDonorSchema }), donorController.updateMyDonorProfile);
router.delete('/me', protect, donorController.deleteMyDonorProfile);
router.get('/:id/contact', contactRevealLimiter, donorController.revealDonorContact);
router.get('/:id', optionalAuth, donorController.getDonorById);

module.exports = router;
