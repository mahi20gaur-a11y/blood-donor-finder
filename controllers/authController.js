const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Donor = require('../models/Donor');
const { normalizePhone } = require('../utils/phone');
const { createOtp, verifyOtp, consumeVerificationToken } = require('../utils/otp');
const { sendOtpSms } = require('../utils/sendSms');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  setAuthCookies,
  clearAuthCookies
} = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');

function sanitizeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    phone: user.phone,
    role: user.role,
    phoneVerified: user.phoneVerified,
    createdAt: user.createdAt
  };
}

const sendOtp = asyncHandler(async (req, res) => {
  const phone = normalizePhone(req.body.phone);
  if (!phone) {
    return res.status(400).json({ error: 'Please provide a valid 10-digit phone number.' });
  }

  const { otp } = createOtp(phone);
  await sendOtpSms({ phone, otp });

  return res.status(200).json({
    message: 'OTP sent successfully. Valid for 5 minutes.',
    expiresInSeconds: 300
  });
});

const verifyOtpCode = asyncHandler(async (req, res) => {
  const phone = normalizePhone(req.body.phone);
  if (!phone) {
    return res.status(400).json({ error: 'Please provide a valid 10-digit phone number.' });
  }

  const result = verifyOtp(phone, req.body.code);
  if (!result.ok) {
    const status = result.attemptsRemaining === 0 ? 429 : 400;
    return res.status(status).json({
      error: result.reason,
      attemptsRemaining: result.attemptsRemaining
    });
  }

  // If authenticated user verifies their own phone, mark phoneVerified on User
  if (req.user) {
    const user = await User.findById(req.user.id);
    if (user && user.phone === phone && !user.phoneVerified) {
      user.phoneVerified = true;
      await user.save();
    }
  }

  return res.status(200).json({
    verified: true,
    verificationToken: result.verificationToken,
    message: 'Phone number verified successfully.'
  });
});

const register = asyncHandler(async (req, res) => {
  const { name, password, verificationToken } = req.body;
  const phone = normalizePhone(req.body.phone);
  if (!phone) {
    return res.status(400).json({ error: 'Please provide a valid 10-digit phone number.' });
  }

  const existing = await User.findOne({ phone });
  if (existing) {
    return res.status(409).json({ error: 'An account with this phone number already exists.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const phoneVerified = verificationToken ? consumeVerificationToken(phone, verificationToken) : false;

  const user = await User.create({
    name: name.trim(),
    phone,
    passwordHash,
    role: 'donor',
    phoneVerified
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setAuthCookies(res, accessToken, refreshToken);

  return res.status(201).json({
    user: sanitizeUser(user)
  });
});

const login = asyncHandler(async (req, res) => {
  const phone = normalizePhone(req.body.phone);
  if (!phone) {
    return res.status(400).json({ error: 'Please provide a valid 10-digit phone number.' });
  }

  const user = await User.findOne({ phone }).select('+passwordHash');
  if (!user) {
    return res.status(401).json({ error: 'Invalid phone number or password.' });
  }

  const isMatch = await bcrypt.compare(req.body.password, user.passwordHash);
  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid phone number or password.' });
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  setAuthCookies(res, accessToken, refreshToken);

  const donor = await Donor.findOne({ user: user._id });

  return res.status(200).json({
    user: sanitizeUser(user),
    donor
  });
});

const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies && req.cookies.refreshToken;
  if (!token) {
    return res.status(401).json({ error: 'Refresh token missing' });
  }

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch (_err) {
    clearAuthCookies(res);
    return res.status(401).json({ error: 'Invalid or expired refresh token' });
  }

  if (payload.type !== 'refresh') {
    clearAuthCookies(res);
    return res.status(401).json({ error: 'Invalid token type' });
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    clearAuthCookies(res);
    return res.status(401).json({ error: 'User no longer exists' });
  }

  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);
  setAuthCookies(res, newAccessToken, newRefreshToken);

  return res.status(200).json({
    ok: true,
    user: sanitizeUser(user)
  });
});

const logout = asyncHandler(async (_req, res) => {
  clearAuthCookies(res);
  return res.status(200).json({ message: 'Logged out successfully' });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  const donor = await Donor.findOne({ user: user._id });
  return res.status(200).json({
    user: sanitizeUser(user),
    donor
  });
});

module.exports = {
  sendOtp,
  verifyOtpCode,
  register,
  login,
  refresh,
  logout,
  getMe
};
