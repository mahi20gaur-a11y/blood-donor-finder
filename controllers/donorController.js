const mongoose = require('mongoose');
const Donor = require('../models/Donor');
const { resolveLocation, findCity } = require('../utils/cities');
const { normalizePhone, maskPhone } = require('../utils/phone');
const { computeEligibility, getEligibilityCutoffDate } = require('../utils/blood');
const { asyncHandler } = require('../middleware/errorHandler');
const { invalidateStatsCache } = require('./statsController');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeDonor(donor, { isAuthenticated = false, forceShowPhone = false, distanceKm = null } = {}) {
  const doc = typeof donor.toObject === 'function' ? donor.toObject() : donor;
  const eligibility = computeEligibility(doc.lastDonationDate);
  const canViewPhone = forceShowPhone || isAuthenticated || doc.hidePhone === false;

  let computedDistance = distanceKm;
  if (computedDistance === null && typeof doc.distanceMeters === 'number') {
    computedDistance = Math.round((doc.distanceMeters / 1000) * 10) / 10;
  }

  return {
    id: String(doc._id),
    name: doc.name,
    age: doc.age,
    gender: doc.gender,
    bloodGroup: doc.bloodGroup,
    phone: canViewPhone ? doc.phone : maskPhone(doc.phone),
    phoneMasked: !canViewPhone,
    city: doc.city,
    state: doc.state,
    location: doc.location,
    lastDonationDate: doc.lastDonationDate,
    isAvailable: doc.isAvailable,
    isVerified: doc.isVerified,
    hidePhone: doc.hidePhone,
    isEligible: eligibility.isEligible,
    daysSinceLastDonation: eligibility.daysSinceLastDonation,
    daysUntilEligible: eligibility.daysUntilEligible,
    distanceKm: computedDistance,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  };
}

const listDonors = asyncHandler(async (req, res) => {
  const {
    bloodGroup,
    city,
    available,
    eligible,
    lat,
    lng,
    radiusKm,
    sort = 'recent',
    page = 1,
    limit = 12
  } = req.query;

  const filter = {};
  if (bloodGroup) {
    filter.bloodGroup = bloodGroup;
  }
  if (city && city.trim()) {
    const cityTrimmed = city.trim();
    const matched = findCity(cityTrimmed);
    if (matched && matched.name.toLowerCase() !== cityTrimmed.toLowerCase()) {
      filter.city = {
        $regex: `^(${escapeRegex(cityTrimmed)}|${escapeRegex(matched.name)})$`,
        $options: 'i'
      };
    } else {
      filter.city = { $regex: escapeRegex(cityTrimmed), $options: 'i' };
    }
  }
  if (available === 'true') {
    filter.isAvailable = true;
  } else if (available === 'false') {
    filter.isAvailable = false;
  }

  if (eligible === 'true') {
    const cutoff = getEligibilityCutoffDate();
    filter.$or = [{ lastDonationDate: null }, { lastDonationDate: { $lte: cutoff } }];
  } else if (eligible === 'false') {
    const cutoff = getEligibilityCutoffDate();
    filter.lastDonationDate = { $gt: cutoff };
  }

  const parsedLat = lat !== undefined && lat !== '' ? Number(lat) : NaN;
  const parsedLng = lng !== undefined && lng !== '' ? Number(lng) : NaN;
  const hasExplicitCoords =
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLng) &&
    parsedLat >= -90 &&
    parsedLat <= 90 &&
    parsedLng >= -180 &&
    parsedLng <= 180;

  let geoCoords = null;
  if (hasExplicitCoords) {
    geoCoords = [parsedLng, parsedLat];
  } else if (sort === 'nearest' && city) {
    const cityObj = findCity(city);
    if (cityObj) {
      geoCoords = [cityObj.lng, cityObj.lat];
    }
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;
  const isAuthenticated = Boolean(req.user);

  if (geoCoords) {
    const geoNearStage = {
      near: { type: 'Point', coordinates: geoCoords },
      distanceField: 'distanceMeters',
      spherical: true,
      query: filter
    };

    const parsedRadius = radiusKm !== undefined && radiusKm !== '' ? Number(radiusKm) : NaN;
    if (Number.isFinite(parsedRadius) && parsedRadius > 0) {
      geoNearStage.maxDistance = parsedRadius * 1000;
    }

    const pipeline = [{ $geoNear: geoNearStage }];

    if (sort === 'recent') {
      pipeline.push({ $sort: { createdAt: -1 } });
    } else if (sort === 'name') {
      pipeline.push({ $sort: { name: 1 } });
    }
    // sort === 'nearest' uses default $geoNear distance ordering

    pipeline.push({
      $facet: {
        data: [{ $skip: skip }, { $limit: limitNum }],
        totalCount: [{ $count: 'count' }]
      }
    });

    const [result] = await Donor.aggregate(pipeline);
    const docs = result?.data || [];
    const total = result?.totalCount?.[0]?.count || 0;
    const totalPages = Math.max(1, Math.ceil(total / limitNum));

    return res.status(200).json({
      donors: docs.map((d) => serializeDonor(d, { isAuthenticated })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasMore: pageNum < totalPages
      }
    });
  }

  let sortObj = { createdAt: -1 };
  if (sort === 'name') {
    sortObj = { name: 1 };
  } else if (sort === 'recent') {
    sortObj = { createdAt: -1 };
  }

  const [docs, total] = await Promise.all([
    Donor.find(filter).sort(sortObj).skip(skip).limit(limitNum),
    Donor.countDocuments(filter)
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limitNum));
  return res.status(200).json({
    donors: docs.map((d) => serializeDonor(d, { isAuthenticated })),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages,
      hasMore: pageNum < totalPages
    }
  });
});

const getDonorById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid donor ID' });
  }
  const donor = await Donor.findById(req.params.id);
  if (!donor) {
    return res.status(404).json({ error: 'Donor not found' });
  }
  return res.status(200).json({
    donor: serializeDonor(donor, { isAuthenticated: Boolean(req.user) })
  });
});

const revealDonorContact = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid donor ID' });
  }
  const donor = await Donor.findById(req.params.id);
  if (!donor) {
    return res.status(404).json({ error: 'Donor not found' });
  }

  return res.status(200).json({
    id: String(donor._id),
    name: donor.name,
    bloodGroup: donor.bloodGroup,
    city: donor.city,
    phone: donor.phone,
    whatsappUrl: `https://wa.me/91${donor.phone}`
  });
});

const getMyDonorProfile = asyncHandler(async (req, res) => {
  const donor = await Donor.findOne({ user: req.user.id });
  if (!donor) {
    return res.status(404).json({ error: 'Donor profile not found' });
  }
  return res.status(200).json({
    donor: serializeDonor(donor, { isAuthenticated: true, forceShowPhone: true })
  });
});

const createDonorProfile = asyncHandler(async (req, res) => {
  const existingProfile = await Donor.findOne({ user: req.user.id });
  if (existingProfile) {
    return res.status(409).json({ error: 'You already have a registered donor profile.' });
  }

  const phone = normalizePhone(req.body.phone);
  if (!phone) {
    return res.status(400).json({ error: 'Please provide a valid 10-digit phone number.' });
  }

  const duplicatePhone = await Donor.findOne({ phone });
  if (duplicatePhone) {
    return res.status(409).json({ error: 'This phone number is already registered with another donor.' });
  }

  const loc = resolveLocation({
    city: req.body.city,
    state: req.body.state,
    lat: req.body.lat,
    lng: req.body.lng
  });

  const donor = await Donor.create({
    user: req.user.id,
    name: req.body.name.trim(),
    age: req.body.age,
    gender: req.body.gender,
    bloodGroup: req.body.bloodGroup,
    phone,
    city: loc.city,
    state: loc.state,
    location: {
      type: 'Point',
      coordinates: loc.coordinates
    },
    lastDonationDate: req.body.lastDonationDate ? new Date(req.body.lastDonationDate) : null,
    isAvailable: req.body.isAvailable !== undefined ? Boolean(req.body.isAvailable) : true,
    hidePhone: req.body.hidePhone !== undefined ? Boolean(req.body.hidePhone) : true
  });

  invalidateStatsCache();

  return res.status(201).json({
    donor: serializeDonor(donor, { isAuthenticated: true, forceShowPhone: true })
  });
});

const updateMyDonorProfile = asyncHandler(async (req, res) => {
  const donor = await Donor.findOne({ user: req.user.id });
  if (!donor) {
    return res.status(404).json({ error: 'Donor profile not found' });
  }

  if (req.body.phone !== undefined) {
    const normalized = normalizePhone(req.body.phone);
    if (!normalized) {
      return res.status(400).json({ error: 'Please provide a valid 10-digit phone number.' });
    }
    const existingPhone = await Donor.findOne({ phone: normalized, _id: { $ne: donor._id } });
    if (existingPhone) {
      return res.status(409).json({ error: 'This phone number is already registered with another donor.' });
    }
    donor.phone = normalized;
  }

  if (req.body.name !== undefined) donor.name = req.body.name.trim();
  if (req.body.age !== undefined) donor.age = req.body.age;
  if (req.body.gender !== undefined) donor.gender = req.body.gender;
  if (req.body.bloodGroup !== undefined) donor.bloodGroup = req.body.bloodGroup;
  if (req.body.isAvailable !== undefined) donor.isAvailable = Boolean(req.body.isAvailable);
  if (req.body.hidePhone !== undefined) donor.hidePhone = Boolean(req.body.hidePhone);

  if (req.body.lastDonationDate !== undefined) {
    donor.lastDonationDate = req.body.lastDonationDate ? new Date(req.body.lastDonationDate) : null;
  }

  if (
    req.body.city !== undefined ||
    req.body.state !== undefined ||
    req.body.lat !== undefined ||
    req.body.lng !== undefined
  ) {
    const loc = resolveLocation({
      city: req.body.city !== undefined ? req.body.city : donor.city,
      state: req.body.state !== undefined ? req.body.state : donor.state,
      lat: req.body.lat,
      lng: req.body.lng
    });
    donor.city = loc.city;
    donor.state = loc.state;
    donor.location = { type: 'Point', coordinates: loc.coordinates };
  }

  await donor.save();
  invalidateStatsCache();

  return res.status(200).json({
    donor: serializeDonor(donor, { isAuthenticated: true, forceShowPhone: true })
  });
});

const deleteMyDonorProfile = asyncHandler(async (req, res) => {
  const deleted = await Donor.findOneAndDelete({ user: req.user.id });
  if (!deleted) {
    return res.status(404).json({ error: 'Donor profile not found' });
  }
  invalidateStatsCache();
  return res.status(200).json({ message: 'Donor profile permanently deleted.' });
});

module.exports = {
  serializeDonor,
  listDonors,
  getDonorById,
  revealDonorContact,
  getMyDonorProfile,
  createDonorProfile,
  updateMyDonorProfile,
  deleteMyDonorProfile
};
