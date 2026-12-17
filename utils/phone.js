/**
 * Normalize Indian 10-digit mobile numbers.
 * Strips spaces, hyphens, parentheses, leading +91 / 91 / 0.
 * Returns 10-digit string or null if invalid.
 * @param {string} raw
 * @returns {string | null}
 */
function normalizePhone(raw) {
  if (raw === undefined || raw === null) return null;
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (!/^\d{10}$/.test(digits)) {
    return null;
  }
  return digits;
}

/**
 * Mask a 10-digit phone number for public display (e.g. ******3210).
 * @param {string} phone
 * @returns {string}
 */
function maskPhone(phone) {
  const normalized = normalizePhone(phone) || String(phone || '');
  if (normalized.length < 4) return '******';
  return `******${normalized.slice(-4)}`;
}

module.exports = { normalizePhone, maskPhone };
