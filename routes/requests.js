const express = require('express');
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { emergencyLimiter } = require('../middleware/rateLimit');
const { BLOOD_GROUPS } = require('../utils/blood');
const requestController = require('../controllers/requestController');

const router = express.Router();

const createRequestSchema = z.object({
  patientName: z.string().trim().min(2, 'Patient name is required').max(100),
  bloodGroup: z.enum(BLOOD_GROUPS),
  hospital: z.string().trim().min(2, 'Hospital name is required').max(150),
  city: z.string().trim().min(2, 'City is required').max(80),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  contactNumber: z.string().trim().min(10, 'Contact number is required').max(16),
  unitsNeeded: z.coerce.number().int().min(1).max(20).optional(),
  urgency: z.enum(['critical', 'urgent', 'normal']).optional(),
  radiusKm: z.coerce.number().min(5).max(500).optional()
});

router.get('/', requestController.listPublicRequests);
router.post('/', emergencyLimiter, validate({ body: createRequestSchema }), requestController.createEmergencyRequest);

module.exports = router;
