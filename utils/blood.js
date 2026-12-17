const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const ELIGIBILITY_DAYS = 90;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * For a recipient blood group, lists compatible donor blood groups (exact group first).
 */
const COMPATIBLE_DONORS = {
  'O-': ['O-'],
  'O+': ['O+', 'O-'],
  'A-': ['A-', 'O-'],
  'A+': ['A+', 'A-', 'O+', 'O-'],
  'B-': ['B-', 'O-'],
  'B+': ['B+', 'B-', 'O+', 'O-'],
  'AB-': ['AB-', 'A-', 'B-', 'O-'],
  'AB+': ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-']
};

/**
 * Compute server-side 90-day donation eligibility.
 * @param {Date | string | null | undefined} lastDonationDate
 * @returns {{ isEligible: boolean, daysSinceLastDonation: number | null, daysUntilEligible: number }}
 */
function computeEligibility(lastDonationDate) {
  if (!lastDonationDate) {
    return {
      isEligible: true,
      daysSinceLastDonation: null,
      daysUntilEligible: 0
    };
  }
  const last = new Date(lastDonationDate).getTime();
  if (Number.isNaN(last)) {
    return {
      isEligible: true,
      daysSinceLastDonation: null,
      daysUntilEligible: 0
    };
  }
  const daysSince = Math.floor((Date.now() - last) / MS_PER_DAY);
  const isEligible = daysSince >= ELIGIBILITY_DAYS;
  return {
    isEligible,
    daysSinceLastDonation: Math.max(0, daysSince),
    daysUntilEligible: isEligible ? 0 : Math.max(0, ELIGIBILITY_DAYS - daysSince)
  };
}

function getEligibilityCutoffDate() {
  return new Date(Date.now() - ELIGIBILITY_DAYS * MS_PER_DAY);
}

function getCompatibleDonorGroups(recipientGroup) {
  return COMPATIBLE_DONORS[recipientGroup] || [recipientGroup];
}

module.exports = {
  BLOOD_GROUPS,
  ELIGIBILITY_DAYS,
  COMPATIBLE_DONORS,
  computeEligibility,
  getEligibilityCutoffDate,
  getCompatibleDonorGroups
};
