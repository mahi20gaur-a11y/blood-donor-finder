const { maskPhone } = require('./phone');

/**
 * Pluggable SMS sender.
 * In development, logs a masked notice (never full phone numbers or production OTPs).
 * In production, wire SMS_PROVIDER (e.g. MSG91, Twilio) using SMS_API_KEY.
 *
 * @param {{ phone: string, otp: string }} payload
 * @returns {Promise<{ delivered: boolean, provider: string }>}
 */
async function sendOtpSms({ phone, otp }) {
  const provider = process.env.SMS_PROVIDER || 'dev-stub';
  const masked = maskPhone(phone);

  if (process.env.NODE_ENV === 'development' && provider === 'dev-stub') {
    // Dev-only console helper for manual local testing; phone is masked.
    console.info(`[DEV SMS STUB] OTP generated for ${masked} (valid 5m): ${otp}`);
    return { delivered: true, provider: 'dev-stub' };
  }

  if (provider === 'msg91' || provider === 'twilio') {
    if (!process.env.SMS_API_KEY) {
      throw new Error(`SMS_API_KEY is required when SMS_PROVIDER=${provider}`);
    }
    // Production integration hook: replace with HTTP call to provider API
    return { delivered: true, provider };
  }

  // Test or non-dev stub without console output
  return { delivered: true, provider };
}

module.exports = { sendOtpSms };
