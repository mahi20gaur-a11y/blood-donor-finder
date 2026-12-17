const BloodRequest = require('../models/BloodRequest');
const Donor = require('../models/Donor');
const { resolveLocation } = require('../utils/cities');
const { normalizePhone, maskPhone } = require('../utils/phone');
const { getCompatibleDonorGroups, getEligibilityCutoffDate, computeEligibility } = require('../utils/blood');
const { asyncHandler } = require('../middleware/errorHandler');
const { invalidateStatsCache } = require('./statsController');

const createEmergencyRequest = asyncHandler(async (req, res) => {
  const contactNumber = normalizePhone(req.body.contactNumber);
  if (!contactNumber) {
    return res.status(400).json({ error: 'Please provide a valid 10-digit contact number.' });
  }

  const loc = resolveLocation({
    city: req.body.city,
    lat: req.body.lat,
    lng: req.body.lng
  });

  const bloodRequest = await BloodRequest.create({
    patientName: req.body.patientName.trim(),
    bloodGroup: req.body.bloodGroup,
    hospital: req.body.hospital.trim(),
    city: loc.city,
    location: {
      type: 'Point',
      coordinates: loc.coordinates
    },
    contactNumber,
    unitsNeeded: req.body.unitsNeeded || 1,
    urgency: req.body.urgency || 'urgent'
  });

  invalidateStatsCache();

  const radiusKm = Math.min(500, Math.max(5, Number(req.body.radiusKm) || 50));
  const compatibleGroups = getCompatibleDonorGroups(req.body.bloodGroup);
  const cutoff = getEligibilityCutoffDate();

  const matchedDocs = await Donor.aggregate([
    {
      $geoNear: {
        near: { type: 'Point', coordinates: loc.coordinates },
        distanceField: 'distanceMeters',
        maxDistance: radiusKm * 1000,
        spherical: true,
        query: {
          bloodGroup: { $in: compatibleGroups },
          isAvailable: true,
          $or: [{ lastDonationDate: null }, { lastDonationDate: { $lte: cutoff } }]
        }
      }
    },
    { $limit: 30 }
  ]);

  const matches = matchedDocs.map((d) => {
    const eligibility = computeEligibility(d.lastDonationDate);
    return {
      id: String(d._id),
      name: d.name,
      bloodGroup: d.bloodGroup,
      isExactMatch: d.bloodGroup === req.body.bloodGroup,
      city: d.city,
      state: d.state,
      phone: d.phone,
      isVerified: d.isVerified,
      isEligible: eligibility.isEligible,
      distanceKm: Math.round((d.distanceMeters / 1000) * 10) / 10
    };
  });

  // Sort exact blood group matches first among nearby results while preserving distance order within each tier
  matches.sort((a, b) => {
    if (a.isExactMatch !== b.isExactMatch) return a.isExactMatch ? -1 : 1;
    return a.distanceKm - b.distanceKm;
  });

  return res.status(201).json({
    request: {
      id: String(bloodRequest._id),
      patientName: bloodRequest.patientName,
      bloodGroup: bloodRequest.bloodGroup,
      hospital: bloodRequest.hospital,
      city: bloodRequest.city,
      unitsNeeded: bloodRequest.unitsNeeded,
      urgency: bloodRequest.urgency,
      status: bloodRequest.status,
      expiresAt: bloodRequest.expiresAt,
      createdAt: bloodRequest.createdAt
    },
    matches,
    exactCount: matches.filter((m) => m.isExactMatch).length,
    compatibleCount: matches.length,
    radiusKm
  });
});

const listPublicRequests = asyncHandler(async (_req, res) => {
  const requests = await BloodRequest.find({ status: 'open' })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  const sanitized = requests.map((r) => ({
    id: String(r._id),
    patientName: r.patientName,
    bloodGroup: r.bloodGroup,
    hospital: r.hospital,
    city: r.city,
    contactNumber: maskPhone(r.contactNumber),
    unitsNeeded: r.unitsNeeded,
    urgency: r.urgency,
    status: r.status,
    createdAt: r.createdAt
  }));

  return res.status(200).json({ requests: sanitized });
});

module.exports = {
  createEmergencyRequest,
  listPublicRequests
};
