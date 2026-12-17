const rateLimit = require('express-rate-limit');

function createLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message }
  });
}

const FIFTEEN_MIN = 15 * 60 * 1000;

const globalLimiter = createLimiter({
  windowMs: FIFTEEN_MIN,
  max: 100,
  message: 'Too many requests from this IP. Please try again after 15 minutes.'
});

const authLimiter = createLimiter({
  windowMs: FIFTEEN_MIN,
  max: 25,
  message: 'Too many authentication attempts. Please try again later.'
});

const otpLimiter = createLimiter({
  windowMs: FIFTEEN_MIN,
  max: 10,
  message: 'Too many OTP requests. Please wait 15 minutes before retrying.'
});

const contactRevealLimiter = createLimiter({
  windowMs: FIFTEEN_MIN,
  max: 20,
  message: 'Contact reveal limit reached. Please try again later.'
});

const emergencyLimiter = createLimiter({
  windowMs: FIFTEEN_MIN,
  max: 15,
  message: 'Too many emergency requests. Please wait a moment and try again.'
});

const contactFormLimiter = createLimiter({
  windowMs: FIFTEEN_MIN,
  max: 10,
  message: 'Too many contact messages submitted. Please try again later.'
});

module.exports = {
  globalLimiter,
  authLimiter,
  otpLimiter,
  contactRevealLimiter,
  emergencyLimiter,
  contactFormLimiter
};
