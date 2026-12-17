const express = require('express');
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { contactFormLimiter } = require('../middleware/rateLimit');
const contactController = require('../controllers/contactController');

const router = express.Router();

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please provide a valid email address'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000)
});

router.post('/', contactFormLimiter, validate({ body: contactSchema }), contactController.submitContactMessage);

module.exports = router;
