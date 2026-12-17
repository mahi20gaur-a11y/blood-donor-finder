const Donor = require('../models/Donor');
const BloodRequest = require('../models/BloodRequest');
const { BLOOD_GROUPS, getEligibilityCutoffDate } = require('../utils/blood');
const { asyncHandler } = require('../middleware/errorHandler');

const STATS_CACHE_TTL_MS = 60 * 1000;
let statsCache = {
  data: null,
  expiresAt: 0
};

function invalidateStatsCache() {
  statsCache = { data: null, expiresAt: 0 };
}

const getStats = asyncHandler(async (_req, res) => {
  const now = Date.now();
  if (statsCache.data && now < statsCache.expiresAt) {
    res.set('Cache-Control', 'public, max-age=60');
    return res.status(200).json(statsCache.data);
  }

  const cutoff = getEligibilityCutoffDate();

  const [
    totalDonors,
    availableDonors,
    eligibleDonors,
    verifiedDonors,
    totalRequests,
    openRequests,
    bloodGroupAgg,
    topCitiesAgg
  ] = await Promise.all([
    Donor.countDocuments(),
    Donor.countDocuments({ isAvailable: true }),
    Donor.countDocuments({
      $or: [{ lastDonationDate: null }, { lastDonationDate: { $lte: cutoff } }]
    }),
    Donor.countDocuments({ isVerified: true }),
    BloodRequest.countDocuments(),
    BloodRequest.countDocuments({ status: 'open' }),
    Donor.aggregate([
      { $group: { _id: '$bloodGroup', count: { $sum: 1 } } }
    ]),
    Donor.aggregate([
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 5 }
    ])
  ]);

  const groupMap = new Map(bloodGroupAgg.map((item) => [item._id, item.count]));
  const bloodGroups = BLOOD_GROUPS.map((group) => ({
    bloodGroup: group,
    count: groupMap.get(group) || 0
  }));

  const topCities = topCitiesAgg.map((item) => ({
    city: item._id || 'Unknown',
    count: item.count
  }));

  const payload = {
    totalDonors,
    availableDonors,
    eligibleDonors,
    verifiedDonors,
    totalRequests,
    openRequests,
    bloodGroups,
    topCities,
    cachedAt: new Date(now).toISOString()
  };

  statsCache = {
    data: payload,
    expiresAt: now + STATS_CACHE_TTL_MS
  };

  res.set('Cache-Control', 'public, max-age=60');
  return res.status(200).json(payload);
});

module.exports = {
  getStats,
  invalidateStatsCache
};
