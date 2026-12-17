const express = require('express');
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { protect, requireRole } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

const router = express.Router();

router.use(protect, requireRole('admin'));

const verifySchema = z.object({
  isVerified: z.boolean().optional()
});

const statusSchema = z.object({
  status: z.enum(['open', 'fulfilled', 'expired'])
});

router.get('/donors', adminController.adminListDonors);
router.patch('/donors/:id/verify', validate({ body: verifySchema }), adminController.adminVerifyDonor);
router.delete('/donors/:id', adminController.adminDeleteDonor);
router.get('/requests', adminController.adminListRequests);
router.patch('/requests/:id', validate({ body: statusSchema }), adminController.adminUpdateRequestStatus);
router.get('/messages', adminController.adminListMessages);

module.exports = router;
