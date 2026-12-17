const mongoose = require('mongoose');
const Donor = require('../models/Donor');
const BloodRequest = require('../models/BloodRequest');
const ContactMessage = require('../models/ContactMessage');
const { asyncHandler } = require('../middleware/errorHandler');
const { serializeDonor } = require('./donorController');
const { invalidateStatsCache } = require('./statsController');

const adminListDonors = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.verified === 'true') filter.isVerified = true;
  if (req.query.verified === 'false') filter.isVerified = false;
  if (req.query.bloodGroup) filter.bloodGroup = req.query.bloodGroup;

  const [donors, total] = await Promise.all([
    Donor.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Donor.countDocuments(filter)
  ]);

  return res.status(200).json({
    donors: donors.map((d) => serializeDonor(d, { isAuthenticated: true, forceShowPhone: true })),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit))
    }
  });
});

const adminVerifyDonor = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid donor ID' });
  }

  const donor = await Donor.findById(req.params.id);
  if (!donor) {
    return res.status(404).json({ error: 'Donor not found' });
  }

  const nextState =
    req.body && typeof req.body.isVerified === 'boolean' ? req.body.isVerified : !donor.isVerified;

  donor.isVerified = nextState;
  await donor.save();
  invalidateStatsCache();

  return res.status(200).json({
    donor: serializeDonor(donor, { isAuthenticated: true, forceShowPhone: true })
  });
});

const adminDeleteDonor = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid donor ID' });
  }

  const deleted = await Donor.findByIdAndDelete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ error: 'Donor not found' });
  }

  invalidateStatsCache();
  return res.status(200).json({ message: 'Donor deleted successfully.' });
});

const adminListRequests = asyncHandler(async (_req, res) => {
  const requests = await BloodRequest.find().sort({ createdAt: -1 }).limit(100);
  return res.status(200).json({ requests });
});

const adminUpdateRequestStatus = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid request ID' });
  }
  const requestDoc = await BloodRequest.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true, runValidators: true }
  );
  if (!requestDoc) {
    return res.status(404).json({ error: 'Blood request not found' });
  }
  invalidateStatsCache();
  return res.status(200).json({ request: requestDoc });
});

const adminListMessages = asyncHandler(async (_req, res) => {
  const messages = await ContactMessage.find().sort({ createdAt: -1 }).limit(100);
  return res.status(200).json({ messages });
});

module.exports = {
  adminListDonors,
  adminVerifyDonor,
  adminDeleteDonor,
  adminListRequests,
  adminUpdateRequestStatus,
  adminListMessages
};
