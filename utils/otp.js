const crypto = require('crypto');

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ATTEMPTS = 3;
const VERIFIED_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes window after OTP verified

// In-memory store keyed by normalized 10-digit phone
const otpStore = new Map();

function generateOtpCode() {
  return String(crypto.randomInt(100000, 1000000));
}

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

/**
 * Create and store a 6-digit OTP for a 10-digit phone number.
 * @param {string} phone
 * @returns {{ otp: string, expiresAt: number }}
 */
function createOtp(phone) {
  const otp = generateOtpCode();
  const expiresAt = Date.now() + OTP_TTL_MS;
  otpStore.set(phone, {
    codeHash: hashOtp(otp),
    expiresAt,
    attempts: 0,
    verified: false,
    verificationToken: null,
    verifiedUntil: null
  });
  return { otp, expiresAt };
}

/**
 * Verify a submitted OTP against stored hash.
 * Enforces 5-minute expiry and max 3 attempts.
 * @param {string} phone
 * @param {string} code
 * @returns {{ ok: boolean, reason?: string, attemptsRemaining?: number, verificationToken?: string }}
 */
function verifyOtp(phone, code) {
  const entry = otpStore.get(phone);
  if (!entry) {
    return { ok: false, reason: 'No active OTP found for this number. Please request a new OTP.' };
  }

  if (Date.now() > entry.expiresAt) {
    otpStore.delete(phone);
    return { ok: false, reason: 'OTP has expired. Please request a new one.' };
  }

  if (entry.attempts >= MAX_ATTEMPTS) {
    otpStore.delete(phone);
    return { ok: false, reason: 'Maximum verification attempts exceeded. Please request a new OTP.' };
  }

  entry.attempts += 1;

  const isMatch = hashOtp(String(code).trim()) === entry.codeHash;
  if (!isMatch) {
    const remaining = MAX_ATTEMPTS - entry.attempts;
    if (remaining <= 0) {
      otpStore.delete(phone);
      return {
        ok: false,
        reason: 'Maximum verification attempts exceeded. Please request a new OTP.',
        attemptsRemaining: 0
      };
    }
    return {
      ok: false,
      reason: 'Invalid OTP code.',
      attemptsRemaining: remaining
    };
  }

  const verificationToken = crypto.randomBytes(24).toString('hex');
  entry.verified = true;
  entry.verificationToken = verificationToken;
  entry.verifiedUntil = Date.now() + VERIFIED_TOKEN_TTL_MS;

  return { ok: true, verificationToken };
}

/**
 * Check and consume a verified OTP token for phone registration/verification.
 * @param {string} phone
 * @param {string} token
 * @returns {boolean}
 */
function consumeVerificationToken(phone, token) {
  if (!token) return false;
  const entry = otpStore.get(phone);
  if (!entry || !entry.verified) return false;
  if (Date.now() > entry.verifiedUntil) {
    otpStore.delete(phone);
    return false;
  }
  if (entry.verificationToken !== token) return false;
  otpStore.delete(phone);
  return true;
}

function clearOtpStore() {
  otpStore.clear();
}

module.exports = {
  OTP_TTL_MS,
  MAX_ATTEMPTS,
  createOtp,
  verifyOtp,
  consumeVerificationToken,
  clearOtpStore
};
