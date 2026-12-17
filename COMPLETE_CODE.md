# BloodLink India — Complete Source Code

Consolidated source code for all configuration, backend, frontend, PWA, seed, and test files in `blood-donor-finder`.

## Included Files

- `.env.example`
- `README.md`
- `package.json`
- `render.yaml`
- `server.js`
- `config/db.js`
- `controllers/adminController.js`
- `controllers/authController.js`
- `controllers/contactController.js`
- `controllers/donorController.js`
- `controllers/requestController.js`
- `controllers/statsController.js`
- `middleware/auth.js`
- `middleware/errorHandler.js`
- `middleware/rateLimit.js`
- `middleware/validate.js`
- `models/BloodRequest.js`
- `models/ContactMessage.js`
- `models/Donor.js`
- `models/User.js`
- `public/index.html`
- `public/manifest.json`
- `public/offline.html`
- `public/robots.txt`
- `public/sitemap.xml`
- `public/sw.js`
- `public/css/style.css`
- `public/icons/icon-192.svg`
- `public/icons/icon-512.svg`
- `public/icons/icon-maskable.svg`
- `public/js/api.js`
- `public/js/app.js`
- `public/js/geo.js`
- `routes/admin.js`
- `routes/auth.js`
- `routes/contact.js`
- `routes/donors.js`
- `routes/requests.js`
- `routes/stats.js`
- `seed/seed.js`
- `tests/api.test.js`
- `utils/blood.js`
- `utils/cities.js`
- `utils/haversine.js`
- `utils/otp.js`
- `utils/phone.js`
- `utils/sendSms.js`

## Binary Assets (Not Inline Text)
- `public/icons/icon-192.png` (generated PNG icon in `public/icons/`)
- `public/icons/icon-512.png` (generated PNG icon in `public/icons/`)
- `public/icons/icon-maskable.png` (generated PNG icon in `public/icons/`)

---

## `.env.example`

```dotenv
# Server
NODE_ENV=development
PORT=5000

# MongoDB
MONGO_URI=mongodb://127.0.0.1:27017/blood-donor-finder

# JWT Secrets (use strong 32+ char random strings in production)
JWT_ACCESS_SECRET=change_this_to_a_long_random_access_secret_min_32_chars
JWT_REFRESH_SECRET=change_this_to_a_long_random_refresh_secret_min_32_chars
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# CORS (comma-separated allowed origins)
CORS_ORIGIN=http://localhost:5000

# Seed Admin Credentials (used by seed/seed.js)
ADMIN_NAME=System Admin
ADMIN_PHONE=9000000000
ADMIN_PASSWORD=Admin@12345

# SMS Provider (dev-stub | msg91 | twilio)
SMS_PROVIDER=dev-stub
SMS_API_KEY=
```

## `README.md`

````markdown
# BloodLink India — Blood Donor Finder PWA

A full-stack, production-ready Progressive Web App for connecting patients with verified, medically eligible voluntary blood donors across 65+ Indian cities.

## Tech Stack
- **Backend:** Node.js (v18+), Express, MongoDB & Mongoose (`2dsphere` geospatial indexing, TTL expiration)
- **Security & Validation:** JWT Access (15m) + Refresh (7d) in `httpOnly`, `sameSite: 'lax'` cookies, `bcryptjs`, `zod`, `helmet` (CSP), `cors`, `express-mongo-sanitize`, `express-rate-limit`
- **Frontend:** Semantic HTML5, responsive CSS3 (light/dark theme, mobile-first 320px–4K), Vanilla JS SPA (hash routing, Canvas charts, XSS-safe DOM rendering)
- **PWA:** Service Worker (`sw.js`) with offline donor list caching, `manifest.json`, install prompt, update toast, and `offline.html`
- **Testing:** Jest, Supertest, `mongodb-memory-server`

---

## Local Setup

### 1. Prerequisites
- **Node.js** `>= 18.0.0`
- **MongoDB** (local `mongod` or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment
Copy `.env.example` to `.env` and set your secrets:
```bash
cp .env.example .env
```
Key variables:
- `MONGO_URI` — MongoDB connection string (e.g. `mongodb://127.0.0.1:27017/blood-donor-finder`)
- `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` — 32+ character random strings
- `CORS_ORIGIN` — allowed frontend origin(s), comma-separated (default `http://localhost:5000`)

### 4. Seed Sample Data (Optional)
Seeds 1 admin account (`9000000000` / `Admin@12345` by default) and 20 donors across Indian cities:
```bash
npm run seed
```
Pass `--reset` to clear existing users/donors before seeding:
```bash
node seed/seed.js --reset
```

### 5. Run the Server
```bash
# Development (with nodemon)
npm run dev

# Production
npm start
```
Open `http://localhost:5000`.

---

## Running Tests
Tests use `mongodb-memory-server` and require no external MongoDB instance:
```bash
npm test
```

---

## API Reference

### Health
- `GET /health` → `{ "status": "ok" }`

### Authentication (`/api/v1/auth`)
- `POST /send-otp` — Send 6-digit OTP (5m expiry, dev console stub)
- `POST /verify-otp` — Verify OTP (max 3 attempts)
- `POST /register` — Create user account & set `httpOnly` JWT cookies
- `POST /login` — Authenticate & set JWT cookies
- `POST /refresh` — Rotate access & refresh tokens from `refreshToken` cookie
- `POST /logout` — Clear auth cookies
- `GET /me` — Get current user & donor profile (protected)

### Donors (`/api/v1/donors`)
- `GET /` — Search & filter donors (`bloodGroup`, `city`, `available`, `eligible`, `lat`, `lng`, `radiusKm`, `sort=nearest|recent|name`, `page`, `limit`). Masks phone unless `hidePhone: false` or authenticated.
- `GET /:id/contact` — Rate-limited full phone reveal
- `GET /me` — Get authenticated user's donor profile
- `POST /` — Create donor profile (1 per user, auto-geocodes via GPS or built-in city table)
- `PUT /me` — Update own donor profile
- `DELETE /me` — Permanently delete own donor profile

### Emergency Blood Requests (`/api/v1/requests`)
- `POST /` — Public rate-limited request; saves request (7-day TTL) and returns compatible available & 90-day eligible donors sorted by distance
- `GET /` — List recent open requests (masked contact numbers)

### Stats & Contact
- `GET /api/v1/stats` — Totals, blood group counts, top 5 cities (60-second cache)
- `POST /api/v1/contact` — Submit contact message

### Admin (`/api/v1/admin`, requires `admin` role)
- `GET /donors` — List all donors
- `PATCH /donors/:id/verify` — Verify or unverify donor
- `DELETE /donors/:id` — Delete donor
- `GET /requests` — View all emergency requests
- `PATCH /requests/:id` — Update request status (`open` | `fulfilled` | `expired`)
- `GET /messages` — View contact messages

---

## Deploying to MongoDB Atlas + Render

1. **MongoDB Atlas:** Create a free M0 cluster, create a database user, allow network access (`0.0.0.0/0` for Render), and copy the `mongodb+srv://...` connection string.
2. **Render:** Connect this repository to Render; `render.yaml` configures the Node web service, `/health` check, and auto-generated JWT secrets.
3. Set `MONGO_URI` and `CORS_ORIGIN` (your Render `https://*.onrender.com` URL) in the Render Dashboard.
4. Run `npm run seed` once via Render Shell (or locally against Atlas `MONGO_URI`) to create the initial admin user.

---

## Future Upgrades
- Real SMS gateway integration (`MSG91` or `Twilio`) in `utils/sendSms.js`
- Web Push Notifications (`web-push` + VAPID keys) to alert nearby eligible donors on critical requests
- Hospital / Blood Bank portal accounts for verified stock & camp updates
- Multi-language support (Hindi, Tamil, Telugu, Bengali, Marathi)
````

## `package.json`

```json
{
  "name": "blood-donor-finder-pwa",
  "version": "1.0.0",
  "description": "Full-stack Blood Donor Finder Progressive Web App built with Node.js, Express, MongoDB, and Vanilla JS.",
  "main": "server.js",
  "engines": {
    "node": ">=18.0.0"
  },
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "seed": "node seed/seed.js",
    "test": "jest --runInBand --detectOpenHandles"
  },
  "keywords": [
    "blood-donor",
    "pwa",
    "express",
    "mongodb",
    "mongoose",
    "healthcare"
  ],
  "license": "MIT",
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "cookie-parser": "^1.4.7",
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^4.21.2",
    "express-mongo-sanitize": "^2.2.0",
    "express-rate-limit": "^7.5.0",
    "helmet": "^8.0.0",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.9.5",
    "zod": "^3.24.1"
  },
  "devDependencies": {
    "jest": "^29.7.0",
    "mongodb-memory-server": "^10.1.4",
    "nodemon": "^3.1.9",
    "supertest": "^7.0.0"
  }
}
```

## `render.yaml`

```yaml
services:
  - type: web
    name: blood-donor-finder
    runtime: node
    plan: free
    buildCommand: npm install
    startCommand: npm start
    healthCheckPath: /health
    envVars:
      - key: NODE_ENV
        value: production
      - key: PORT
        value: 10000
      - key: MONGO_URI
        sync: false
      - key: JWT_ACCESS_SECRET
        generateValue: true
      - key: JWT_REFRESH_SECRET
        generateValue: true
      - key: JWT_ACCESS_EXPIRES_IN
        value: 15m
      - key: JWT_REFRESH_EXPIRES_IN
        value: 7d
      - key: CORS_ORIGIN
        sync: false
      - key: SMS_PROVIDER
        value: dev-stub
```

## `server.js`

```javascript
require('dotenv').config();
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');

const { connectDB } = require('./config/db');
const { globalLimiter } = require('./middleware/rateLimit');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const donorRoutes = require('./routes/donors');
const requestRoutes = require('./routes/requests');
const contactRoutes = require('./routes/contact');
const adminRoutes = require('./routes/admin');
const statsRoutes = require('./routes/stats');

const app = express();

// Trust reverse proxy (Render / Nginx / Cloudflare) for secure cookies and rate limiting
app.set('trust proxy', 1);

// Security HTTP headers with Content Security Policy
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

// CORS configuration (restricted origins + credentials)
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5000')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true
  })
);

app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: false, limit: '100kb' }));
app.use(cookieParser());
app.use(mongoSanitize());

// Health check
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Rate-limit API routes
app.use('/api', globalLimiter);

// API v1 routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/donors', donorRoutes);
app.use('/api/v1/requests', requestRoutes);
app.use('/api/v1/contact', contactRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/stats', statsRoutes);

// Return 404 JSON for unknown API endpoints
app.use('/api', notFoundHandler);

// Static frontend & PWA assets
const publicDir = path.join(__dirname, 'public');
app.use(
  express.static(publicDir, {
    maxAge: process.env.NODE_ENV === 'production' ? '1h' : 0,
    setHeaders(res, filePath) {
      if (filePath.endsWith('sw.js')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    }
  })
);

// SPA fallback for client routes
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
  }
  return res.sendFile(path.join(publicDir, 'index.html'));
});

app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

if (require.main === module) {
  connectDB()
    .then(() => {
      app.listen(PORT, () => {
        console.info(`Blood Donor Finder server running on http://localhost:${PORT}`);
      });
    })
    .catch((err) => {
      console.error('Failed to connect to MongoDB:', err.message);
      process.exit(1);
    });
}

module.exports = app;
```

## `config/db.js`

```javascript
const mongoose = require('mongoose');

async function connectDB(uri) {
  const mongoUri = uri || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blood-donor-finder';
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(mongoUri, {
    autoIndex: true
  });
  return conn;
}

module.exports = { connectDB };
```

## `controllers/adminController.js`

```javascript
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
```

## `controllers/authController.js`

```javascript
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
```

## `controllers/contactController.js`

```javascript
const ContactMessage = require('../models/ContactMessage');
const { asyncHandler } = require('../middleware/errorHandler');

const submitContactMessage = asyncHandler(async (req, res) => {
  const saved = await ContactMessage.create({
    name: req.body.name.trim(),
    email: req.body.email.trim().toLowerCase(),
    message: req.body.message.trim()
  });

  return res.status(201).json({
    id: String(saved._id),
    message: 'Thank you for your message. Our team will review it shortly.'
  });
});

module.exports = { submitContactMessage };
```

## `controllers/donorController.js`

```javascript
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
```

## `controllers/requestController.js`

```javascript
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
```

## `controllers/statsController.js`

```javascript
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
```

## `middleware/auth.js`

```javascript
const jwt = require('jsonwebtoken');

function getAccessSecret() {
  return process.env.JWT_ACCESS_SECRET || 'dev_access_secret_replace_in_production_32chars';
}

function getRefreshSecret() {
  return process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret_replace_in_production_32chars';
}

function signAccessToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      role: user.role,
      name: user.name
    },
    getAccessSecret(),
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' }
  );
}

function signRefreshToken(user) {
  return jwt.sign(
    {
      sub: String(user._id),
      type: 'refresh'
    },
    getRefreshSecret(),
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
}

function verifyAccessToken(token) {
  return jwt.verify(token, getAccessSecret());
}

function verifyRefreshToken(token) {
  return jwt.verify(token, getRefreshSecret());
}

function getCookieOptions(maxAgeMs) {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/',
    maxAge: maxAgeMs
  };
}

function setAuthCookies(res, accessToken, refreshToken) {
  res.cookie('accessToken', accessToken, getCookieOptions(15 * 60 * 1000));
  res.cookie('refreshToken', refreshToken, getCookieOptions(7 * 24 * 60 * 60 * 1000));
}

function clearAuthCookies(res) {
  const isProd = process.env.NODE_ENV === 'production';
  const opts = {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProd,
    path: '/'
  };
  res.clearCookie('accessToken', opts);
  res.clearCookie('refreshToken', opts);
}

function extractAccessToken(req) {
  if (req.cookies && req.cookies.accessToken) {
    return req.cookies.accessToken;
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function protect(req, res, next) {
  const token = extractAccessToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      role: payload.role,
      name: payload.name
    };
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired access token' });
  }
}

function optionalAuth(req, res, next) {
  const token = extractAccessToken(req);
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      role: payload.role,
      name: payload.name
    };
  } catch (_err) {
    req.user = null;
  }
  return next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }
    return next();
  };
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  setAuthCookies,
  clearAuthCookies,
  protect,
  optionalAuth,
  requireRole
};
```

## `middleware/errorHandler.js`

```javascript
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, _req, res, _next) {
  // Never log passwords, tokens, OTPs, or full phone numbers
  if (process.env.NODE_ENV === 'development') {
    console.error(`[Error] ${err.name || 'Error'}: ${err.message}`);
  }

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      error: messages[0] || 'Validation error',
      details: messages
    });
  }

  if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    const field = fields[0] || 'record';
    return res.status(409).json({
      error: `A record with this ${field} already exists.`
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({ error: 'Invalid resource identifier.' });
  }

  const status = err.statusCode || err.status || 500;
  const message = status >= 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message || 'Internal server error';

  return res.status(status).json({ error: message });
}

module.exports = {
  asyncHandler,
  notFoundHandler,
  errorHandler
};
```

## `middleware/rateLimit.js`

```javascript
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
```

## `middleware/validate.js`

```javascript
const { ZodError } = require('zod');

/**
 * Zod request validation middleware for body, query, and params.
 * @param {{ body?: import('zod').ZodSchema, query?: import('zod').ZodSchema, params?: import('zod').ZodSchema }} schemas
 */
function validate(schemas) {
  return (req, res, next) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      return next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.issues.map((issue) => ({
          field: issue.path.join('.') || 'request',
          message: issue.message
        }));
        return res.status(400).json({
          error: details[0]?.message || 'Validation failed',
          details
        });
      }
      return next(err);
    }
  };
}

module.exports = { validate };
```

## `models/BloodRequest.js`

```javascript
const mongoose = require('mongoose');
const { BLOOD_GROUPS } = require('../utils/blood');
const { normalizePhone } = require('../utils/phone');

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const bloodRequestSchema = new mongoose.Schema(
  {
    patientName: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    bloodGroup: {
      type: String,
      enum: BLOOD_GROUPS,
      required: [true, 'Blood group is required']
    },
    hospital: {
      type: String,
      required: [true, 'Hospital name is required'],
      trim: true,
      minlength: 2,
      maxlength: 150
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: 80
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
        required: true
      },
      coordinates: {
        type: [Number],
        required: true
      }
    },
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
      validate: {
        validator(v) {
          return /^\d{10}$/.test(v);
        },
        message: 'Contact number must be a valid 10-digit number'
      }
    },
    unitsNeeded: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
      default: 1
    },
    urgency: {
      type: String,
      enum: ['critical', 'urgent', 'normal'],
      default: 'urgent'
    },
    status: {
      type: String,
      enum: ['open', 'fulfilled', 'expired'],
      default: 'open'
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + SEVEN_DAYS_MS)
    }
  },
  {
    timestamps: true
  }
);

bloodRequestSchema.index({ location: '2dsphere' });
bloodRequestSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

bloodRequestSchema.pre('validate', function normalizeRequestPhone(next) {
  if (this.contactNumber) {
    const normalized = normalizePhone(this.contactNumber);
    if (normalized) {
      this.contactNumber = normalized;
    }
  }
  next();
});

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
```

## `models/ContactMessage.js`

```javascript
const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: 2,
    maxlength: 80
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    minlength: 10,
    maxlength: 2000
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('ContactMessage', contactMessageSchema);
```

## `models/Donor.js`

```javascript
const mongoose = require('mongoose');
const { BLOOD_GROUPS } = require('../utils/blood');
const { normalizePhone } = require('../utils/phone');

const donorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    name: {
      type: String,
      required: [true, 'Donor name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters']
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [18, 'Minimum donor age is 18'],
      max: [65, 'Maximum donor age is 65']
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      required: [true, 'Gender is required']
    },
    bloodGroup: {
      type: String,
      enum: BLOOD_GROUPS,
      required: [true, 'Blood group is required']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
      validate: {
        validator(v) {
          return /^\d{10}$/.test(v);
        },
        message: 'Phone must be a valid 10-digit number'
      }
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: 80
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      maxlength: 80
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
        required: true
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator(coords) {
            return (
              Array.isArray(coords) &&
              coords.length === 2 &&
              coords[0] >= -180 &&
              coords[0] <= 180 &&
              coords[1] >= -90 &&
              coords[1] <= 90
            );
          },
          message: 'Location must be valid [longitude, latitude] coordinates'
        }
      }
    },
    lastDonationDate: {
      type: Date,
      default: null,
      validate: {
        validator(val) {
          if (!val) return true;
          return val.getTime() <= Date.now();
        },
        message: 'Last donation date cannot be in the future'
      }
    },
    isAvailable: {
      type: Boolean,
      default: true
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    hidePhone: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

donorSchema.index({ location: '2dsphere' });
donorSchema.index({ bloodGroup: 1, isAvailable: 1 });
donorSchema.index({ city: 1 });

donorSchema.pre('validate', function normalizeDonorPhone(next) {
  if (this.phone) {
    const normalized = normalizePhone(this.phone);
    if (normalized) {
      this.phone = normalized;
    }
  }
  next();
});

module.exports = mongoose.model('Donor', donorSchema);
```

## `models/User.js`

```javascript
const mongoose = require('mongoose');
const { normalizePhone } = require('../utils/phone');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [80, 'Name cannot exceed 80 characters']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    trim: true,
    validate: {
      validator(v) {
        return /^\d{10}$/.test(v);
      },
      message: 'Phone must be a valid 10-digit number'
    }
  },
  passwordHash: {
    type: String,
    required: true,
    select: false
  },
  role: {
    type: String,
    enum: ['donor', 'admin'],
    default: 'donor'
  },
  phoneVerified: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

userSchema.pre('validate', function normalizeUserPhone(next) {
  if (this.phone) {
    const normalized = normalizePhone(this.phone);
    if (normalized) {
      this.phone = normalized;
    }
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
```

## `public/index.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#c81e1e" />
  <meta name="description" content="BloodLink India — Find verified, eligible blood donors near you across 65+ Indian cities and broadcast urgent blood requests." />
  <title>BloodLink India — Blood Donor Finder PWA</title>
  <link rel="manifest" href="/manifest.json" />
  <link rel="icon" type="image/svg+xml" href="/icons/icon-192.svg" />
  <link rel="apple-touch-icon" href="/icons/icon-192.png" />
  <link rel="stylesheet" href="/css/style.css" />
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <!-- Offline Status Banner -->
  <div id="offline-banner" class="offline-banner" role="status" aria-live="polite" hidden>
    <span>You are offline. Viewing cached donor information; live updates will resume when connected.</span>
  </div>

  <!-- Sticky Header -->
  <header class="site-header" role="banner">
    <div class="container header-inner">
      <a href="#home" class="brand" aria-label="BloodLink India Home">
        <svg class="brand-logo" width="36" height="36" viewBox="0 0 64 64" aria-hidden="true">
          <path d="M32 4C32 4 10 28 10 42a22 22 0 0 0 44 0C54 28 32 4 32 4z" fill="currentColor"/>
          <rect x="28.5" y="30" width="7" height="20" rx="2" fill="#ffffff"/>
          <rect x="22" y="36.5" width="20" height="7" rx="2" fill="#ffffff"/>
        </svg>
        <span class="brand-text">
          <strong>BloodLink</strong>
          <small>India Donor Network</small>
        </span>
      </a>

      <div class="header-actions-mobile">
        <a href="#emergency" class="btn btn-emergency btn-sm" id="header-emergency-btn">
          Need blood urgently?
        </a>
        <button
          type="button"
          id="menu-toggle"
          class="icon-btn menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded="false"
          aria-controls="primary-nav"
        >
          <span class="hamburger-lines" aria-hidden="true"></span>
        </button>
      </div>

      <nav id="primary-nav" class="primary-nav" aria-label="Main navigation">
        <ul class="nav-list">
          <li><a href="#home" class="nav-link" data-route="home">Home</a></li>
          <li><a href="#find" class="nav-link" data-route="find">Find Donors</a></li>
          <li><a href="#register" class="nav-link" data-route="register">Donate</a></li>
          <li><a href="#compatibility" class="nav-link" data-route="compatibility">Compatibility</a></li>
          <li><a href="#stats" class="nav-link" data-route="stats">Stats</a></li>
          <li><a href="#about" class="nav-link" data-route="about">About</a></li>
          <li id="nav-auth-item"><a href="#auth" class="nav-link" data-route="auth">Sign In</a></li>
          <li id="nav-profile-item" hidden><a href="#profile" class="nav-link" data-route="profile">My Profile</a></li>
          <li id="nav-admin-item" hidden><a href="#admin" class="nav-link" data-route="admin">Admin</a></li>
        </ul>

        <div class="nav-utilities">
          <a href="#emergency" class="btn btn-emergency desktop-emergency-btn">
            Need blood urgently?
          </a>
          <button type="button" id="install-app-btn" class="btn btn-outline btn-sm" hidden>
            Install App
          </button>
          <button
            type="button"
            id="theme-toggle"
            class="icon-btn"
            aria-label="Toggle light and dark theme"
            title="Toggle theme"
          >
            <span id="theme-icon" aria-hidden="true">🌙</span>
          </button>
        </div>
      </nav>
    </div>
  </header>

  <main id="main-content" tabindex="-1">
    <!-- HOME SECTION -->
    <section id="section-home" class="page-section" data-route="home" aria-labelledby="hero-heading">
      <div class="hero">
        <div class="container hero-grid">
          <div class="hero-copy">
            <span class="pill-badge">24/7 Community Blood Network</span>
            <h1 id="hero-heading">Every Drop Counts. Find Eligible Blood Donors Near You.</h1>
            <p class="hero-subtitle">
              Connect directly with verified, eligible voluntary blood donors across 65+ Indian cities. Zero middlemen, privacy-protected contacts, and instant emergency matching.
            </p>
            <div class="hero-ctas">
              <a href="#find" class="btn btn-primary btn-lg">Find a Donor</a>
              <a href="#register" class="btn btn-outline btn-lg">Register as Donor</a>
              <a href="#emergency" class="btn btn-emergency btn-lg">Urgent Blood Request</a>
            </div>
          </div>

          <div class="hero-card" aria-label="Live community impact counters">
            <h2>Live Network Pulse</h2>
            <div class="stats-mini-grid">
              <div class="stat-tile">
                <span class="stat-value" id="home-total-donors">--</span>
                <span class="stat-label">Registered Donors</span>
              </div>
              <div class="stat-tile">
                <span class="stat-value" id="home-available-donors">--</span>
                <span class="stat-label">Available Now</span>
              </div>
              <div class="stat-tile">
                <span class="stat-value" id="home-eligible-donors">--</span>
                <span class="stat-label">90-Day Eligible</span>
              </div>
              <div class="stat-tile">
                <span class="stat-value" id="home-open-requests">--</span>
                <span class="stat-label">Active Requests</span>
              </div>
            </div>
            <p class="muted-note">Eligibility is automatically verified using the standard 90-day donation cooling period.</p>
          </div>
        </div>
      </div>

      <div class="container section-block">
        <h2 class="section-title">How BloodLink Works</h2>
        <div class="cards-3">
          <article class="info-card">
            <div class="step-num" aria-hidden="true">1</div>
            <h3>Search or Broadcast</h3>
            <p>Filter donors by blood group, city, or GPS radius — or submit an urgent patient request for instant matching.</p>
          </article>
          <article class="info-card">
            <div class="step-num" aria-hidden="true">2</div>
            <h3>Check Eligibility &amp; Distance</h3>
            <p>Every donor card displays real-time availability, 90-day medical eligibility, verification badge, and distance in km.</p>
          </article>
          <article class="info-card">
            <div class="step-num" aria-hidden="true">3</div>
            <h3>Connect Safely</h3>
            <p>Reveal contact details with rate-limit protection, then call or message on WhatsApp in one tap.</p>
          </article>
        </div>
      </div>

      <div class="alt-band">
        <div class="container section-block">
          <h2 class="section-title">Why Donate Blood?</h2>
          <div class="cards-3">
            <article class="info-card">
              <h3>Save Up to 3 Lives</h3>
              <p>A single unit of whole blood can be separated into red cells, plasma, and platelets to help multiple patients.</p>
            </article>
            <article class="info-card">
              <h3>Zero Cost, Quick Recovery</h3>
              <p>The donation takes only 10–15 minutes, and your body replenishes fluid volume within 24–48 hours.</p>
            </article>
            <article class="info-card">
              <h3>Your Privacy First</h3>
              <p>Keep your phone number masked in public listings and toggle your availability anytime from your profile.</p>
            </article>
          </div>
        </div>
      </div>

      <div class="container section-block">
        <h2 class="section-title">Frequently Asked Questions</h2>
        <div class="faq-list" id="faq-accordion">
          <div class="faq-item">
            <button type="button" class="faq-trigger" aria-expanded="false">
              <span>Who is eligible to register as a blood donor?</span>
              <span class="faq-icon" aria-hidden="true">+</span>
            </button>
            <div class="faq-panel" hidden>
              <p>Healthy adults aged 18 to 65 years weighing at least 50 kg can donate blood. Our system automatically enforces a 90-day waiting window after your last recorded donation.</p>
            </div>
          </div>
          <div class="faq-item">
            <button type="button" class="faq-trigger" aria-expanded="false">
              <span>How is my phone number protected?</span>
              <span class="faq-icon" aria-hidden="true">+</span>
            </button>
            <div class="faq-panel" hidden>
              <p>By default, donor phone numbers are masked (e.g., ******3210) in public search results. Genuine seekers use a rate-limited reveal button or log in to view contacts.</p>
            </div>
          </div>
          <div class="faq-item">
            <button type="button" class="faq-trigger" aria-expanded="false">
              <span>Does this app work without GPS permission?</span>
              <span class="faq-icon" aria-hidden="true">+</span>
            </button>
            <div class="faq-panel" hidden>
              <p>Yes! If you decline location access or are on a desktop, simply pick any of the 65+ supported Indian cities and we calculate distance using built-in city coordinates.</p>
            </div>
          </div>
          <div class="faq-item">
            <button type="button" class="faq-trigger" aria-expanded="false">
              <span>Can I use BloodLink offline during an emergency?</span>
              <span class="faq-icon" aria-hidden="true">+</span>
            </button>
            <div class="faq-panel" hidden>
              <p>Yes. BloodLink is an installable PWA. Your most recently fetched donor list is cached locally so you can still view donor cards even if your signal drops.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- FIND DONORS SECTION -->
    <section id="section-find" class="page-section container section-block" data-route="find" aria-labelledby="find-heading" hidden>
      <div class="section-header-row">
        <div>
          <h1 id="find-heading">Find Blood Donors</h1>
          <p class="section-subtitle">Search available, medically eligible donors by blood group, city, or proximity.</p>
        </div>
        <button type="button" id="find-use-location-btn" class="btn btn-outline">
          Use my location
        </button>
      </div>

      <form id="find-filters-form" class="filter-panel" novalidate>
        <div class="filter-grid">
          <div class="field">
            <label for="filter-blood-group">Blood Group</label>
            <select id="filter-blood-group" name="bloodGroup">
              <option value="">All Groups</option>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </div>

          <div class="field">
            <label for="filter-city">City</label>
            <input id="filter-city" name="city" type="text" list="indian-cities-datalist" placeholder="e.g. Mumbai, Bengaluru" />
          </div>

          <div class="field">
            <label for="filter-radius">Radius (km)</label>
            <select id="filter-radius" name="radiusKm">
              <option value="">Any distance</option>
              <option value="10">Within 10 km</option>
              <option value="25">Within 25 km</option>
              <option value="50" selected>Within 50 km</option>
              <option value="100">Within 100 km</option>
              <option value="250">Within 250 km</option>
            </select>
          </div>

          <div class="field">
            <label for="filter-sort">Sort By</label>
            <select id="filter-sort" name="sort">
              <option value="nearest">Nearest first</option>
              <option value="recent">Recently active</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>

        <div class="filter-toggles">
          <label class="checkbox-label">
            <input type="checkbox" id="filter-available" checked />
            <span>Available only</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" id="filter-eligible" checked />
            <span>90-day eligible only</span>
          </label>
          <div class="filter-actions">
            <button type="submit" class="btn btn-primary">Search Donors</button>
            <button type="button" id="filter-reset-btn" class="btn btn-ghost">Reset</button>
          </div>
        </div>

        <p id="find-location-status" class="location-status" aria-live="polite"></p>
      </form>

      <div id="find-results-meta" class="results-meta" aria-live="polite"></div>

      <!-- Skeleton loader -->
      <div id="donors-skeleton" class="donor-grid" hidden aria-hidden="true">
        <div class="skeleton-card"></div>
        <div class="skeleton-card"></div>
        <div class="skeleton-card"></div>
        <div class="skeleton-card"></div>
      </div>

      <!-- Empty state -->
      <div id="donors-empty" class="empty-state" hidden>
        <h3>No matching donors found</h3>
        <p>Try expanding your search radius, clearing the city filter, or posting an urgent blood request to notify compatible blood groups.</p>
        <a href="#emergency" class="btn btn-emergency">Post Emergency Request</a>
      </div>

      <!-- Donor cards -->
      <div id="donors-list" class="donor-grid" aria-live="polite"></div>

      <div id="donors-pagination" class="pagination-bar" hidden>
        <button type="button" id="load-more-donors-btn" class="btn btn-outline">Load More Donors</button>
      </div>
    </section>

    <!-- REGISTER DONOR SECTION -->
    <section id="section-register" class="page-section container section-block" data-route="register" aria-labelledby="register-heading" hidden>
      <div class="form-container">
        <h1 id="register-heading">Become a Blood Donor</h1>
        <p class="section-subtitle">Create your voluntary donor profile. Your contact number stays masked until needed.</p>

        <div id="register-already-exists" class="notice-banner" hidden>
          <p>You already have an active donor profile.</p>
          <a href="#profile" class="btn btn-primary btn-sm">Manage My Profile</a>
        </div>

        <form id="register-donor-form" class="card-form" novalidate>
          <div class="form-grid-2">
            <div class="field">
              <label for="reg-name">Full Name *</label>
              <input id="reg-name" name="name" type="text" required minlength="2" maxlength="80" placeholder="Aarav Sharma" />
              <span class="field-error" id="err-reg-name"></span>
            </div>

            <div class="field">
              <label for="reg-phone">10-Digit Mobile Number *</label>
              <input id="reg-phone" name="phone" type="tel" inputmode="numeric" required placeholder="9876543210" />
              <span class="field-error" id="err-reg-phone"></span>
            </div>

            <div class="field" id="reg-password-group">
              <label for="reg-password">Account Password * (min 6 chars)</label>
              <input id="reg-password" name="password" type="password" minlength="6" autocomplete="new-password" placeholder="Create a password" />
              <span class="field-error" id="err-reg-password"></span>
            </div>

            <div class="field">
              <label for="reg-age">Age (18–65) *</label>
              <input id="reg-age" name="age" type="number" min="18" max="65" required placeholder="26" />
              <span class="field-error" id="err-reg-age"></span>
            </div>

            <div class="field">
              <label for="reg-gender">Gender *</label>
              <select id="reg-gender" name="gender" required>
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
              <span class="field-error" id="err-reg-gender"></span>
            </div>

            <div class="field">
              <label for="reg-blood-group">Blood Group *</label>
              <select id="reg-blood-group" name="bloodGroup" required>
                <option value="">Select blood group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
              <span class="field-error" id="err-reg-blood-group"></span>
            </div>

            <div class="field">
              <label for="reg-city">City *</label>
              <div class="input-with-btn">
                <input id="reg-city" name="city" type="text" list="indian-cities-datalist" required placeholder="Select or type city" />
                <button type="button" id="reg-use-gps-btn" class="btn btn-outline btn-sm">GPS</button>
              </div>
              <span class="field-error" id="err-reg-city"></span>
            </div>

            <div class="field">
              <label for="reg-last-donation">Last Donation Date (optional)</label>
              <input id="reg-last-donation" name="lastDonationDate" type="date" />
              <span class="field-error" id="err-reg-last-donation"></span>
            </div>
          </div>

          <input type="hidden" id="reg-lat" name="lat" />
          <input type="hidden" id="reg-lng" name="lng" />
          <p id="reg-gps-status" class="muted-note" aria-live="polite"></p>

          <div class="checkbox-stack">
            <label class="checkbox-label">
              <input type="checkbox" id="reg-available" checked />
              <span>I am currently available to donate</span>
            </label>
            <label class="checkbox-label">
              <input type="checkbox" id="reg-hide-phone" checked />
              <span>Mask my phone number in public listings (recommended)</span>
            </label>
            <label class="checkbox-label">
              <input type="checkbox" id="reg-consent" required />
              <span>I confirm I am medically fit (18–65 yrs, 50+ kg) and consent to be contacted for voluntary blood donation.</span>
            </label>
            <span class="field-error" id="err-reg-consent"></span>
          </div>

          <div class="medical-disclaimer" role="note">
            <strong>Medical Disclaimer:</strong> BloodLink connects voluntary donors with patients. Final donor screening, hemoglobin testing, and transfusion safety checks must always be performed by a licensed blood bank or hospital.
          </div>

          <button type="submit" class="btn btn-primary btn-lg" id="reg-submit-btn">Complete Donor Registration</button>
        </form>
      </div>
    </section>

    <!-- EMERGENCY REQUEST SECTION -->
    <section id="section-emergency" class="page-section container section-block" data-route="emergency" aria-labelledby="emergency-heading" hidden>
      <div class="emergency-header">
        <span class="pill-badge pill-danger">Urgent Patient Match</span>
        <h1 id="emergency-heading">Need Blood Urgently?</h1>
        <p class="section-subtitle">Submit patient details to immediately view compatible, available &amp; 90-day eligible donors sorted by distance.</p>
      </div>

      <div class="emergency-layout">
        <form id="emergency-form" class="card-form" novalidate>
          <div class="form-grid-2">
            <div class="field">
              <label for="em-patient">Patient Name *</label>
              <input id="em-patient" name="patientName" type="text" required placeholder="Patient full name" />
            </div>

            <div class="field">
              <label for="em-blood-group">Required Blood Group *</label>
              <select id="em-blood-group" name="bloodGroup" required>
                <option value="">Select blood group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            <div class="field">
              <label for="em-hospital">Hospital / Blood Bank *</label>
              <input id="em-hospital" name="hospital" type="text" required placeholder="e.g. AIIMS, Apollo Hospital" />
            </div>

            <div class="field">
              <label for="em-city">City *</label>
              <div class="input-with-btn">
                <input id="em-city" name="city" type="text" list="indian-cities-datalist" required placeholder="e.g. Delhi, Chennai" />
                <button type="button" id="em-use-gps-btn" class="btn btn-outline btn-sm">GPS</button>
              </div>
            </div>

            <div class="field">
              <label for="em-contact">Attendant Contact (10 digits) *</label>
              <input id="em-contact" name="contactNumber" type="tel" inputmode="numeric" required placeholder="9876543210" />
            </div>

            <div class="field">
              <label for="em-units">Units Needed</label>
              <input id="em-units" name="unitsNeeded" type="number" min="1" max="20" value="1" />
            </div>

            <div class="field">
              <label for="em-urgency">Urgency Level</label>
              <select id="em-urgency" name="urgency">
                <option value="critical">Critical (Immediate)</option>
                <option value="urgent" selected>Urgent (Within hours)</option>
                <option value="normal">Scheduled</option>
              </select>
            </div>

            <div class="field">
              <label for="em-radius">Search Radius</label>
              <select id="em-radius" name="radiusKm">
                <option value="25">25 km</option>
                <option value="50" selected>50 km</option>
                <option value="100">100 km</option>
                <option value="250">250 km</option>
              </select>
            </div>
          </div>

          <input type="hidden" id="em-lat" />
          <input type="hidden" id="em-lng" />
          <p id="em-gps-status" class="muted-note" aria-live="polite"></p>

          <button type="submit" class="btn btn-emergency btn-lg">Find Compatible Donors Now</button>
        </form>

        <div id="emergency-results" class="emergency-results" aria-live="polite">
          <div class="empty-state">
            <h3>Instant Match Results</h3>
            <p>Submit the request form to see verified &amp; eligible compatible donors ranked by proximity, with one-tap call and WhatsApp alerts.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- COMPATIBILITY SECTION -->
    <section id="section-compatibility" class="page-section container section-block" data-route="compatibility" aria-labelledby="compat-heading" hidden>
      <h1 id="compat-heading">Blood Compatibility Checker</h1>
      <p class="section-subtitle">Select a patient's blood group to see compatible donor blood types and search matching donors immediately.</p>

      <div class="compat-selector" role="group" aria-label="Select patient blood group">
        <button type="button" class="compat-btn active" data-group="O-">O-</button>
        <button type="button" class="compat-btn" data-group="O+">O+</button>
        <button type="button" class="compat-btn" data-group="A-">A-</button>
        <button type="button" class="compat-btn" data-group="A+">A+</button>
        <button type="button" class="compat-btn" data-group="B-">B-</button>
        <button type="button" class="compat-btn" data-group="B+">B+</button>
        <button type="button" class="compat-btn" data-group="AB-">AB-</button>
        <button type="button" class="compat-btn" data-group="AB+">AB+</button>
      </div>

      <div class="compat-result-card" id="compat-result-card">
        <div class="compat-cols">
          <div>
            <h3>Can Receive Red Cells From</h3>
            <div id="compat-receive-list" class="badge-group"></div>
          </div>
          <div>
            <h3>Can Donate Red Cells To</h3>
            <div id="compat-donate-list" class="badge-group"></div>
          </div>
        </div>
        <p id="compat-fact" class="muted-note"></p>
        <button type="button" id="compat-find-btn" class="btn btn-primary">Find compatible donors</button>
      </div>
    </section>

    <!-- STATS SECTION -->
    <section id="section-stats" class="page-section container section-block" data-route="stats" aria-labelledby="stats-heading" hidden>
      <div class="section-header-row">
        <div>
          <h1 id="stats-heading">Community Donor Statistics</h1>
          <p class="section-subtitle">Live blood group distribution and top active cities across the network.</p>
        </div>
        <button type="button" id="refresh-stats-btn" class="btn btn-outline btn-sm">Refresh Stats</button>
      </div>

      <div class="stats-kpi-grid">
        <div class="kpi-card">
          <span class="kpi-label">Total Registered Donors</span>
          <strong class="kpi-value" id="stats-total">--</strong>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Available Donors</span>
          <strong class="kpi-value" id="stats-available">--</strong>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">90-Day Eligible Donors</span>
          <strong class="kpi-value" id="stats-eligible">--</strong>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Verified Profiles</span>
          <strong class="kpi-value" id="stats-verified">--</strong>
        </div>
      </div>

      <div class="charts-grid">
        <div class="chart-card">
          <h2>Donors by Blood Group</h2>
          <canvas id="blood-group-chart" width="600" height="300" aria-label="Bar chart of donors per blood group"></canvas>
        </div>

        <div class="chart-card">
          <h2>Top 5 Active Cities</h2>
          <div id="top-cities-bars" class="city-bars-list"></div>
        </div>
      </div>
    </section>

    <!-- ABOUT & CONTACT SECTION -->
    <section id="section-about" class="page-section container section-block" data-route="about" aria-labelledby="about-heading" hidden>
      <h1 id="about-heading">About BloodLink India</h1>
      <div class="about-grid">
        <div class="about-info">
          <article class="info-card">
            <h2>Our Mission</h2>
            <p>BloodLink India bridges the critical last-mile gap between hospital blood requirements and willing voluntary donors across India using privacy-first, zero-cost open web technology.</p>
          </article>

          <article class="info-card">
            <h2>National Helpline &amp; Safety Note</h2>
            <p>For immediate medical emergencies, call <strong>108</strong> (Ambulance) or <strong>104</strong> (National Health Helpline). You can also verify licensed blood bank stock via the Government of India <strong>e-RaktKosh</strong> portal.</p>
          </article>

          <article class="info-card">
            <h2>Privacy &amp; Data Protection</h2>
            <p>Phone numbers are masked by default, passwords are salted and hashed with bcrypt, and authentication uses HttpOnly cookies. We never sell or share donor information with third-party marketers.</p>
          </article>
        </div>

        <form id="contact-form" class="card-form" novalidate>
          <h2>Contact Us</h2>
          <p class="section-subtitle">Questions, blood camp partnerships, or feedback? Send us a message.</p>
          <div class="field">
            <label for="contact-name">Your Name *</label>
            <input id="contact-name" name="name" type="text" required minlength="2" placeholder="Full name" />
          </div>
          <div class="field">
            <label for="contact-email">Email Address *</label>
            <input id="contact-email" name="email" type="email" required placeholder="you@example.com" />
          </div>
          <div class="field">
            <label for="contact-message">Message *</label>
            <textarea id="contact-message" name="message" rows="5" required minlength="10" placeholder="How can we help?"></textarea>
          </div>
          <button type="submit" class="btn btn-primary">Send Message</button>
        </form>
      </div>
    </section>

    <!-- AUTH SECTION -->
    <section id="section-auth" class="page-section container section-block" data-route="auth" aria-labelledby="auth-heading" hidden>
      <div class="auth-wrapper">
        <h1 id="auth-heading">Account Access</h1>
        <div class="tab-bar" role="tablist">
          <button type="button" class="tab-btn active" id="tab-login" role="tab" aria-selected="true">Sign In</button>
          <button type="button" class="tab-btn" id="tab-signup" role="tab" aria-selected="false">Create Account</button>
        </div>

        <form id="login-form" class="card-form" novalidate>
          <div class="field">
            <label for="login-phone">10-Digit Mobile Number *</label>
            <input id="login-phone" name="phone" type="tel" inputmode="numeric" required placeholder="9876543210" />
          </div>
          <div class="field">
            <label for="login-password">Password *</label>
            <input id="login-password" name="password" type="password" required autocomplete="current-password" placeholder="Enter your password" />
          </div>
          <button type="submit" class="btn btn-primary btn-lg">Sign In</button>
        </form>

        <form id="signup-form" class="card-form" novalidate hidden>
          <div class="field">
            <label for="signup-name">Full Name *</label>
            <input id="signup-name" name="name" type="text" required minlength="2" placeholder="Your full name" />
          </div>
          <div class="field">
            <label for="signup-phone">10-Digit Mobile Number *</label>
            <div class="input-with-btn">
              <input id="signup-phone" name="phone" type="tel" inputmode="numeric" required placeholder="9876543210" />
              <button type="button" id="send-otp-btn" class="btn btn-outline btn-sm">Send OTP</button>
            </div>
          </div>
          <div class="field" id="otp-verify-group" hidden>
            <label for="signup-otp">Enter 6-Digit OTP (optional for quick signup)</label>
            <div class="input-with-btn">
              <input id="signup-otp" type="text" inputmode="numeric" maxlength="6" placeholder="6-digit OTP" />
              <button type="button" id="verify-otp-btn" class="btn btn-outline btn-sm">Verify OTP</button>
            </div>
            <p id="otp-status-msg" class="muted-note" aria-live="polite"></p>
          </div>
          <div class="field">
            <label for="signup-password">Password * (min 6 chars)</label>
            <input id="signup-password" name="password" type="password" required minlength="6" autocomplete="new-password" placeholder="Choose a password" />
          </div>
          <button type="submit" class="btn btn-primary btn-lg">Create Account</button>
        </form>
      </div>
    </section>

    <!-- PROFILE SECTION -->
    <section id="section-profile" class="page-section container section-block" data-route="profile" aria-labelledby="profile-heading" hidden>
      <div class="section-header-row">
        <div>
          <h1 id="profile-heading">My Donor Profile</h1>
          <p class="section-subtitle" id="profile-account-summary"></p>
        </div>
        <button type="button" id="logout-btn" class="btn btn-outline">Sign Out</button>
      </div>

      <div id="profile-no-donor" class="empty-state" hidden>
        <h3>No Donor Profile Yet</h3>
        <p>Your account is active, but you haven't registered a blood donor profile yet.</p>
        <a href="#register" class="btn btn-primary">Register as Donor</a>
      </div>

      <form id="profile-edit-form" class="card-form" hidden novalidate>
        <div class="profile-status-badges" id="profile-badges"></div>

        <div class="form-grid-2">
          <div class="field">
            <label for="prof-name">Full Name</label>
            <input id="prof-name" name="name" type="text" required minlength="2" />
          </div>
          <div class="field">
            <label for="prof-phone">Mobile Number</label>
            <input id="prof-phone" name="phone" type="tel" inputmode="numeric" required />
          </div>
          <div class="field">
            <label for="prof-age">Age</label>
            <input id="prof-age" name="age" type="number" min="18" max="65" required />
          </div>
          <div class="field">
            <label for="prof-gender">Gender</label>
            <select id="prof-gender" name="gender" required>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div class="field">
            <label for="prof-blood-group">Blood Group</label>
            <select id="prof-blood-group" name="bloodGroup" required>
              <option value="A+">A+</option>
              <option value="A-">A-</option>
              <option value="B+">B+</option>
              <option value="B-">B-</option>
              <option value="AB+">AB+</option>
              <option value="AB-">AB-</option>
              <option value="O+">O+</option>
              <option value="O-">O-</option>
            </select>
          </div>
          <div class="field">
            <label for="prof-city">City</label>
            <input id="prof-city" name="city" type="text" list="indian-cities-datalist" required />
          </div>
          <div class="field">
            <label for="prof-last-donation">Last Donation Date</label>
            <input id="prof-last-donation" name="lastDonationDate" type="date" />
          </div>
        </div>

        <div class="checkbox-stack">
          <label class="checkbox-label">
            <input type="checkbox" id="prof-available" />
            <span>Available to donate blood</span>
          </label>
          <label class="checkbox-label">
            <input type="checkbox" id="prof-hide-phone" />
            <span>Hide phone number in public searches</span>
          </label>
        </div>

        <div class="profile-actions">
          <button type="submit" class="btn btn-primary">Save Changes</button>
          <button type="button" id="delete-profile-btn" class="btn btn-danger-outline">Delete Donor Profile</button>
        </div>
      </form>
    </section>

    <!-- ADMIN SECTION -->
    <section id="section-admin" class="page-section container section-block" data-route="admin" aria-labelledby="admin-heading" hidden>
      <div class="section-header-row">
        <div>
          <h1 id="admin-heading">Admin Moderation Dashboard</h1>
          <p class="section-subtitle">Verify donors, monitor urgent blood requests, and review contact messages.</p>
        </div>
        <button type="button" id="admin-refresh-btn" class="btn btn-outline btn-sm">Refresh Data</button>
      </div>

      <div class="tab-bar" role="tablist">
        <button type="button" class="tab-btn active" data-admin-tab="donors">Donors</button>
        <button type="button" class="tab-btn" data-admin-tab="requests">Blood Requests</button>
        <button type="button" class="tab-btn" data-admin-tab="messages">Messages</button>
      </div>

      <div id="admin-panel-donors" class="admin-panel"></div>
      <div id="admin-panel-requests" class="admin-panel" hidden></div>
      <div id="admin-panel-messages" class="admin-panel" hidden></div>
    </section>

    <!-- 404 SECTION -->
    <section id="section-404" class="page-section container section-block" data-route="404" aria-labelledby="notfound-heading" hidden>
      <div class="empty-state">
        <h1 id="notfound-heading">404 — Page Not Found</h1>
        <p>The page section you requested does not exist.</p>
        <a href="#home" class="btn btn-primary">Return Home</a>
      </div>
    </section>
  </main>

  <footer class="site-footer" role="contentinfo">
    <div class="container footer-inner">
      <p><strong>BloodLink India</strong> — Voluntary Blood Donor Network. Always verify screening at a licensed blood bank.</p>
      <div class="footer-links">
        <a href="#find">Find Donors</a>
        <a href="#register">Register</a>
        <a href="#emergency">Emergency</a>
        <a href="#compatibility">Compatibility</a>
        <a href="#about">Privacy &amp; Contact</a>
      </div>
    </div>
  </footer>

  <!-- Shared Datalist for 65+ Indian Cities -->
  <datalist id="indian-cities-datalist"></datalist>

  <!-- Toast Notifications -->
  <div id="toast-container" class="toast-container" aria-live="polite" aria-atomic="true"></div>

  <!-- SW Update Banner -->
  <div id="sw-update-toast" class="update-toast" role="alert" hidden>
    <span>A new version of BloodLink is ready.</span>
    <button type="button" id="sw-update-btn" class="btn btn-primary btn-sm">Update now</button>
  </div>

  <!-- Accessible Confirmation Modal -->
  <div id="confirm-modal" class="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title" hidden>
    <div class="modal-dialog">
      <h2 id="modal-title">Confirm Action</h2>
      <p id="modal-message"></p>
      <div class="modal-actions">
        <button type="button" id="modal-cancel-btn" class="btn btn-outline">Cancel</button>
        <button type="button" id="modal-confirm-btn" class="btn btn-emergency">Confirm</button>
      </div>
    </div>
  </div>

  <script src="/js/api.js"></script>
  <script src="/js/geo.js"></script>
  <script src="/js/app.js"></script>
</body>
</html>
```

## `public/manifest.json`

```json
{
  "name": "BloodLink India — Blood Donor Finder",
  "short_name": "BloodLink",
  "description": "Find verified, eligible blood donors near you across India and raise urgent blood requests instantly.",
  "start_url": "/#home",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait-primary",
  "theme_color": "#c81e1e",
  "background_color": "#ffffff",
  "categories": ["medical", "health", "utilities"],
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icons/icon-maskable.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    },
    {
      "src": "/icons/icon-192.svg",
      "sizes": "192x192",
      "type": "image/svg+xml",
      "purpose": "any"
    },
    {
      "src": "/icons/icon-512.svg",
      "sizes": "512x512",
      "type": "image/svg+xml",
      "purpose": "any"
    },
    {
      "src": "/icons/icon-maskable.svg",
      "sizes": "512x512",
      "type": "image/svg+xml",
      "purpose": "maskable"
    }
  ],
  "shortcuts": [
    {
      "name": "Find Donor",
      "short_name": "Find Donor",
      "description": "Search available and eligible blood donors nearby",
      "url": "/#find",
      "icons": [{ "src": "/icons/icon-192.png", "sizes": "192x192" }]
    },
    {
      "name": "Emergency Request",
      "short_name": "Emergency",
      "description": "Post an urgent blood requirement and find matching donors immediately",
      "url": "/#emergency",
      "icons": [{ "src": "/icons/icon-192.png", "sizes": "192x192" }]
    }
  ]
}
```

## `public/offline.html`

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#c81e1e" />
  <title>Offline — BloodLink India</title>
  <link rel="stylesheet" href="/css/style.css" />
</head>
<body>
  <main class="offline-wrapper">
    <div class="offline-card">
      <svg class="brand-svg" width="56" height="56" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M32 6C32 6 12 29 12 42a20 20 0 0 0 40 0C52 29 32 6 32 6z" fill="#c81e1e"/>
        <rect x="29" y="31" width="6" height="18" rx="2" fill="#ffffff"/>
        <rect x="23" y="37" width="18" height="6" rx="2" fill="#ffffff"/>
      </svg>
      <h1>You are currently offline</h1>
      <p>
        No internet connection was detected. Previously viewed donor searches remain available when you reopen the app, or you can retry once reconnected.
      </p>
      <div class="offline-actions">
        <a href="/#find" class="btn btn-primary">Open Cached Donors</a>
        <a href="/#home" class="btn btn-outline">Retry Connection</a>
      </div>
      <p class="helpline-note">
        <strong>Medical Emergency?</strong> Call <strong>108</strong> (Ambulance) or <strong>104</strong> (Health Helpline) immediately.
      </p>
    </div>
  </main>
</body>
</html>
```

## `public/robots.txt`

```text
User-agent: *
Allow: /
Disallow: /api/

Sitemap: /sitemap.xml
```

## `public/sitemap.xml`

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>/#home</loc>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>/#find</loc>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>/#register</loc>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>/#emergency</loc>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>/#compatibility</loc>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>/#stats</loc>
    <priority>0.7</priority>
  </url>
  <url>
    <loc>/#about</loc>
    <priority>0.6</priority>
  </url>
</urlset>
```

## `public/sw.js`

```javascript
const CACHE_VERSION = 'v1.0.0';
const STATIC_CACHE = `bloodlink-static-${CACHE_VERSION}`;
const DATA_CACHE = `bloodlink-data-${CACHE_VERSION}`;

const APP_SHELL = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json',
  '/css/style.css',
  '/js/api.js',
  '/js/geo.js',
  '/js/app.js',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable.png',
  '/icons/icon-192.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => cache.addAll(APP_SHELL))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== STATIC_CACHE && key !== DATA_CACHE)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

function isStaticAsset(pathname) {
  return (
    pathname.startsWith('/css/') ||
    pathname.startsWith('/js/') ||
    pathname.startsWith('/icons/') ||
    pathname === '/manifest.json'
  );
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first for donor list API (caches last fetched donors for offline viewing)
  if (url.pathname === '/api/v1/donors') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(DATA_CACHE).then((cache) => {
              cache.put(request, copy);
              cache.put('/api/v1/donors__latest', response.clone());
            });
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(DATA_CACHE);
          const exact = await cache.match(request);
          if (exact) return exact;
          const latest = await cache.match('/api/v1/donors__latest');
          if (latest) return latest;
          return new Response(
            JSON.stringify({
              error: 'You are offline and no cached donor list is available yet.',
              donors: [],
              pagination: { page: 1, limit: 12, total: 0, totalPages: 1, hasMore: false }
            }),
            { status: 503, headers: { 'Content-Type': 'application/json' } }
          );
        })
    );
    return;
  }

  // Do not cache other API calls
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // Cache-first for static assets
  if (isStaticAsset(url.pathname)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((networkRes) => {
          if (networkRes.ok) {
            const copy = networkRes.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
          }
          return networkRes;
        });
      })
    );
    return;
  }

  // Network-first for HTML pages / navigation requests
  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put('/index.html', copy));
          }
          return response;
        })
        .catch(async () => {
          const cachedIndex = await caches.match('/index.html');
          if (cachedIndex) return cachedIndex;
          return caches.match('/offline.html');
        })
    );
  }
});
```

## `public/css/style.css`

```css
:root {
  --bg: #ffffff;
  --bg-alt: #fdf2f2;
  --surface: #ffffff;
  --surface-muted: #f8f9fa;
  --text: #18181b;
  --text-muted: #52525b;
  --border: #e4e4e7;
  --primary: #c81e1e;
  --primary-hover: #9b1c1c;
  --primary-soft: #fee2e2;
  --danger: #b91c1c;
  --success: #15803d;
  --success-soft: #dcfce7;
  --warning: #b45309;
  --warning-soft: #fef3c7;
  --shadow: 0 4px 18px rgba(0, 0, 0, 0.06);
  --radius: 12px;
  --radius-sm: 8px;
  --focus-ring: 0 0 0 3px rgba(200, 30, 30, 0.35);
}

[data-theme="dark"] {
  --bg: #0f1115;
  --bg-alt: #181418;
  --surface: #181b21;
  --surface-muted: #22262f;
  --text: #f4f4f5;
  --text-muted: #a1a1aa;
  --border: #2e333f;
  --primary: #ef4444;
  --primary-hover: #dc2626;
  --primary-soft: rgba(239, 68, 68, 0.18);
  --danger: #f87171;
  --success: #4ade80;
  --success-soft: rgba(74, 222, 128, 0.16);
  --warning: #fbbf24;
  --warning-soft: rgba(251, 191, 36, 0.16);
  --shadow: 0 6px 24px rgba(0, 0, 0, 0.45);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  background-color: var(--bg);
  color: var(--text);
  line-height: 1.55;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

main {
  flex: 1;
}

img,
svg,
canvas {
  max-width: 100%;
}

:focus-visible {
  outline: none;
  box-shadow: var(--focus-ring);
}

.skip-link {
  position: absolute;
  left: -9999px;
  top: 0;
  background: var(--primary);
  color: #ffffff;
  padding: 0.75rem 1rem;
  z-index: 2000;
  font-weight: 600;
}

.skip-link:focus {
  left: 0.75rem;
  top: 0.75rem;
  border-radius: var(--radius-sm);
}

.container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1rem;
}

.offline-banner {
  background: #92400e;
  color: #ffffff;
  text-align: center;
  padding: 0.55rem 1rem;
  font-size: 0.9rem;
  font-weight: 500;
}

/* Header & Navigation */
.site-header {
  position: sticky;
  top: 0;
  z-index: 1000;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  box-shadow: 0 1px 8px rgba(0, 0, 0, 0.04);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 68px;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding-top: 0.4rem;
  padding-bottom: 0.4rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
  color: var(--text);
  min-height: 44px;
}

.brand-logo {
  color: var(--primary);
  flex-shrink: 0;
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-text strong {
  font-size: 1.15rem;
  color: var(--primary);
}

.brand-text small {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.header-actions-mobile {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.primary-nav {
  display: none;
  width: 100%;
  flex-direction: column;
  gap: 0.75rem;
  padding: 0.75rem 0 0.5rem;
  border-top: 1px solid var(--border);
}

.primary-nav.open {
  display: flex;
}

.nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0.45rem 0.75rem;
  border-radius: var(--radius-sm);
  text-decoration: none;
  color: var(--text);
  font-weight: 500;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.nav-link:hover,
.nav-link.active {
  background: var(--primary-soft);
  color: var(--primary);
}

.nav-utilities {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.desktop-emergency-btn {
  display: none;
}

/* Buttons */
.btn,
.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  min-height: 44px;
  min-width: 44px;
  padding: 0.55rem 1.05rem;
  border-radius: var(--radius-sm);
  font-size: 0.95rem;
  font-weight: 600;
  font-family: inherit;
  text-decoration: none;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
}

.btn:active {
  transform: translateY(1px);
}

.btn-sm {
  min-height: 44px;
  padding: 0.4rem 0.85rem;
  font-size: 0.875rem;
}

.btn-lg {
  padding: 0.75rem 1.4rem;
  font-size: 1rem;
}

.btn-primary {
  background: var(--primary);
  color: #ffffff;
}

.btn-primary:hover {
  background: var(--primary-hover);
}

.btn-emergency {
  background: #b91c1c;
  color: #ffffff;
  box-shadow: 0 2px 10px rgba(185, 28, 28, 0.3);
}

.btn-emergency:hover {
  background: #991b1b;
}

.btn-outline {
  background: transparent;
  color: var(--text);
  border-color: var(--border);
}

.btn-outline:hover {
  border-color: var(--primary);
  color: var(--primary);
}

.btn-ghost {
  background: transparent;
  color: var(--text-muted);
}

.btn-ghost:hover {
  color: var(--text);
  background: var(--surface-muted);
}

.btn-danger-outline {
  background: transparent;
  color: var(--danger);
  border-color: var(--danger);
}

.btn-danger-outline:hover {
  background: var(--primary-soft);
}

.icon-btn {
  padding: 0.45rem;
  background: var(--surface-muted);
  color: var(--text);
  border-color: var(--border);
}

.hamburger-lines {
  display: block;
  width: 20px;
  height: 2px;
  background: currentColor;
  position: relative;
}

.hamburger-lines::before,
.hamburger-lines::after {
  content: "";
  position: absolute;
  left: 0;
  width: 20px;
  height: 2px;
  background: currentColor;
}

.hamburger-lines::before {
  top: -6px;
}

.hamburger-lines::after {
  top: 6px;
}

/* Hero & Sections */
.hero {
  background: linear-gradient(135deg, var(--bg-alt) 0%, var(--bg) 100%);
  border-bottom: 1px solid var(--border);
  padding: 2.5rem 0;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
  align-items: center;
}

.hero-copy h1 {
  font-size: clamp(1.75rem, 4vw, 2.75rem);
  line-height: 1.15;
  margin: 0.75rem 0 1rem;
}

.hero-subtitle {
  color: var(--text-muted);
  font-size: 1.05rem;
  margin-bottom: 1.5rem;
  max-width: 60ch;
}

.hero-ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.hero-card,
.info-card,
.card-form,
.filter-panel,
.compat-result-card,
.chart-card,
.kpi-card,
.donor-card,
.empty-state {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 1.35rem;
}

.stats-mini-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.85rem;
  margin: 1rem 0;
}

.stat-tile {
  background: var(--surface-muted);
  border-radius: var(--radius-sm);
  padding: 0.85rem;
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 1.65rem;
  font-weight: 800;
  color: var(--primary);
}

.stat-label {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.section-block {
  padding-top: 2.25rem;
  padding-bottom: 2.5rem;
}

.alt-band {
  background: var(--bg-alt);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
}

.section-title {
  font-size: 1.6rem;
  margin: 0 0 1.25rem;
}

.section-subtitle {
  color: var(--text-muted);
  margin: 0.25rem 0 1.25rem;
}

.section-header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1rem;
}

.cards-3 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

.step-num {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--primary);
  color: #ffffff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  margin-bottom: 0.6rem;
}

/* Badges & Pills */
.pill-badge {
  display: inline-block;
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 700;
  background: var(--primary-soft);
  color: var(--primary);
}

.pill-danger {
  background: #fee2e2;
  color: #991b1b;
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 600;
}

.badge-success {
  background: var(--success-soft);
  color: var(--success);
}

.badge-warning {
  background: var(--warning-soft);
  color: var(--warning);
}

.badge-danger {
  background: var(--primary-soft);
  color: var(--primary);
}

.badge-neutral {
  background: var(--surface-muted);
  color: var(--text-muted);
  border: 1px solid var(--border);
}

.blood-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 52px;
  height: 44px;
  padding: 0 0.65rem;
  border-radius: var(--radius-sm);
  background: var(--primary);
  color: #ffffff;
  font-size: 1.15rem;
  font-weight: 800;
}

/* FAQ Accordion */
.faq-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.faq-item {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  overflow: hidden;
}

.faq-trigger {
  width: 100%;
  min-height: 48px;
  padding: 0.85rem 1rem;
  background: transparent;
  color: var(--text);
  border: none;
  font-family: inherit;
  font-size: 1rem;
  font-weight: 600;
  text-align: left;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  cursor: pointer;
}

.faq-panel {
  padding: 0 1rem 1rem;
  color: var(--text-muted);
}

/* Forms & Filters */
.filter-panel {
  margin-bottom: 1.25rem;
}

.filter-grid,
.form-grid-2 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field label {
  font-size: 0.88rem;
  font-weight: 600;
}

.field input,
.field select,
.field textarea {
  width: 100%;
  min-height: 44px;
  padding: 0.55rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--bg);
  color: var(--text);
  font-family: inherit;
  font-size: 0.95rem;
}

.field textarea {
  min-height: 110px;
  resize: vertical;
}

.input-with-btn {
  display: flex;
  gap: 0.5rem;
}

.input-with-btn input {
  flex: 1;
}

.filter-toggles {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
}

.filter-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.checkbox-stack {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin: 1.1rem 0;
}

.checkbox-label {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-height: 44px;
  cursor: pointer;
  font-size: 0.94rem;
}

.checkbox-label input[type="checkbox"] {
  width: 20px;
  height: 20px;
  accent-color: var(--primary);
  flex-shrink: 0;
}

.field-error {
  color: var(--danger);
  font-size: 0.82rem;
  min-height: 1rem;
}

.muted-note,
.location-status,
.results-meta {
  font-size: 0.88rem;
  color: var(--text-muted);
}

.medical-disclaimer,
.notice-banner {
  background: var(--bg-alt);
  border-left: 4px solid var(--primary);
  padding: 0.9rem 1rem;
  border-radius: var(--radius-sm);
  margin: 1rem 0;
  font-size: 0.9rem;
}

/* Donor Cards */
.donor-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
  margin-top: 1rem;
}

.donor-card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.donor-card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
}

.donor-card-title {
  margin: 0;
  font-size: 1.1rem;
}

.donor-meta {
  color: var(--text-muted);
  font-size: 0.88rem;
}

.donor-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.donor-contact-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin-top: auto;
  padding-top: 0.65rem;
  border-top: 1px solid var(--border);
}

.phone-display {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-weight: 700;
  font-size: 0.95rem;
}

.pagination-bar {
  display: flex;
  justify-content: center;
  margin-top: 1.5rem;
}

/* Skeleton Loader */
.skeleton-card {
  height: 200px;
  border-radius: var(--radius);
  background: linear-gradient(90deg, var(--surface-muted) 25%, var(--border) 50%, var(--surface-muted) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.3s infinite linear;
}

@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

/* Emergency Layout */
.emergency-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  align-items: start;
}

.emergency-results {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

/* Compatibility */
.compat-selector {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-bottom: 1.25rem;
}

.compat-btn {
  min-width: 60px;
  min-height: 46px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-weight: 700;
  font-size: 1rem;
  cursor: pointer;
}

.compat-btn.active {
  background: var(--primary);
  color: #ffffff;
  border-color: var(--primary);
}

.compat-cols {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
  margin-bottom: 1rem;
}

.badge-group {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

/* Stats */
.stats-kpi-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.kpi-card {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.kpi-label {
  font-size: 0.85rem;
  color: var(--text-muted);
}

.kpi-value {
  font-size: 1.85rem;
  color: var(--primary);
}

.charts-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
}

.city-bars-list {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.city-bar-row {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.city-bar-label {
  display: flex;
  justify-content: space-between;
  font-size: 0.9rem;
  font-weight: 600;
}

.city-bar-track {
  height: 12px;
  border-radius: 999px;
  background: var(--surface-muted);
  overflow: hidden;
}

.city-bar-fill {
  height: 100%;
  background: var(--primary);
  border-radius: 999px;
  transition: width 0.3s ease;
}

/* About, Auth, Profile, Admin */
.about-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

.about-info {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.auth-wrapper,
.form-container {
  max-width: 780px;
  margin: 0 auto;
}

.auth-wrapper {
  max-width: 480px;
}

.tab-bar {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.tab-btn {
  min-height: 44px;
  padding: 0.5rem 1rem;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: var(--radius-sm);
  font-weight: 600;
  cursor: pointer;
}

.tab-btn.active {
  background: var(--primary);
  color: #ffffff;
  border-color: var(--primary);
}

.profile-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1rem;
}

.profile-status-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.admin-table-wrap {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.admin-table th,
.admin-table td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

.admin-table th {
  background: var(--surface-muted);
  font-weight: 700;
}

/* Footer */
.site-footer {
  border-top: 1px solid var(--border);
  background: var(--surface);
  padding: 1.5rem 0;
  margin-top: 2rem;
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  font-size: 0.88rem;
  color: var(--text-muted);
}

.footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.footer-links a {
  color: var(--text);
  text-decoration: none;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
}

.footer-links a:hover {
  color: var(--primary);
}

/* Toasts & Modals */
.toast-container {
  position: fixed;
  right: 1rem;
  bottom: 1rem;
  z-index: 2500;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-width: min(360px, calc(100vw - 2rem));
}

.toast {
  background: #18181b;
  color: #ffffff;
  padding: 0.8rem 1rem;
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow);
  border-left: 4px solid var(--primary);
  font-size: 0.9rem;
}

.toast-success {
  border-left-color: #22c55e;
}

.toast-error {
  border-left-color: #ef4444;
}

.update-toast {
  position: fixed;
  left: 1rem;
  bottom: 1rem;
  z-index: 2500;
  background: var(--surface);
  border: 1px solid var(--primary);
  padding: 0.75rem 1rem;
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 3000;
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.modal-backdrop[hidden],
[hidden] {
  display: none !important;
}

.modal-dialog {
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.5rem;
  max-width: 440px;
  width: 100%;
  box-shadow: var(--shadow);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  margin-top: 1.25rem;
}

/* Offline page */
.offline-wrapper {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}

.offline-card {
  max-width: 480px;
  text-align: center;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 2rem;
  box-shadow: var(--shadow);
}

.offline-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin: 1.25rem 0;
}

/* Responsive Breakpoints */
@media (min-width: 640px) {
  .filter-grid,
  .form-grid-2,
  .donor-grid,
  .compat-cols {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 768px) {
  .hero-grid {
    grid-template-columns: 1.25fr 0.95fr;
  }

  .cards-3 {
    grid-template-columns: repeat(3, 1fr);
  }

  .stats-kpi-grid {
    grid-template-columns: repeat(4, 1fr);
  }

  .charts-grid,
  .about-grid,
  .emergency-layout {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .header-actions-mobile {
    display: none;
  }

  .primary-nav {
    display: flex !important;
    width: auto;
    flex: 1;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 0;
    border-top: none;
  }

  .nav-list {
    flex-direction: row;
    align-items: center;
    gap: 0.15rem;
  }

  .desktop-emergency-btn {
    display: inline-flex;
  }

  .donor-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .filter-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## `public/icons/icon-192.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" width="192" height="192">
  <rect width="192" height="192" rx="36" fill="#c81e1e"/>
  <path d="M96 30C96 30 46 88 46 122a50 50 0 0 0 100 0C146 88 96 30 96 30z" fill="#ffffff"/>
  <rect x="88" y="96" width="16" height="44" rx="4" fill="#c81e1e"/>
  <rect x="74" y="110" width="44" height="16" rx="4" fill="#c81e1e"/>
</svg>
```

## `public/icons/icon-512.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="96" fill="#c81e1e"/>
  <path d="M256 76C256 76 122 232 122 322a134 134 0 0 0 268 0C390 232 256 76 256 76z" fill="#ffffff"/>
  <rect x="234" y="256" width="44" height="116" rx="10" fill="#c81e1e"/>
  <rect x="198" y="292" width="116" height="44" rx="10" fill="#c81e1e"/>
</svg>
```

## `public/icons/icon-maskable.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#c81e1e"/>
  <path d="M256 108C256 108 154 230 154 306a102 102 0 0 0 204 0C358 230 256 108 256 108z" fill="#ffffff"/>
  <rect x="240" y="252" width="32" height="88" rx="8" fill="#c81e1e"/>
  <rect x="212" y="280" width="88" height="32" rx="8" fill="#c81e1e"/>
</svg>
```

## `public/js/api.js`

```javascript
(function attachApiClient(global) {
  const BASE_URL = '/api/v1';
  let refreshPromise = null;

  async function refreshAccessToken() {
    if (!refreshPromise) {
      refreshPromise = fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      })
        .then((res) => res.ok)
        .catch(() => false)
        .finally(() => {
          refreshPromise = null;
        });
    }
    return refreshPromise;
  }

  async function request(path, options = {}) {
    const {
      method = 'GET',
      body,
      skipAuthRefresh = false
    } = options;

    const fetchOptions = {
      method,
      credentials: 'include',
      headers: {}
    };

    if (body !== undefined) {
      fetchOptions.headers['Content-Type'] = 'application/json';
      fetchOptions.body = JSON.stringify(body);
    }

    let response;
    try {
      response = await fetch(`${BASE_URL}${path}`, fetchOptions);
    } catch (_networkErr) {
      const err = new Error('Network error. Please check your internet connection.');
      err.status = 0;
      throw err;
    }

    const isAuthEndpoint =
      path.startsWith('/auth/login') ||
      path.startsWith('/auth/register') ||
      path.startsWith('/auth/refresh');

    if (response.status === 401 && !skipAuthRefresh && !isAuthEndpoint) {
      const refreshed = await refreshAccessToken();
      if (refreshed) {
        response = await fetch(`${BASE_URL}${path}`, fetchOptions);
      }
    }

    let data = {};
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = await response.json().catch(() => ({}));
    }

    if (!response.ok) {
      const err = new Error(data.error || `Request failed (${response.status})`);
      err.status = response.status;
      err.details = data.details || [];
      throw err;
    }

    return data;
  }

  function buildQuery(params) {
    const qs = new URLSearchParams();
    Object.entries(params || {}).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        qs.set(key, String(val));
      }
    });
    const str = qs.toString();
    return str ? `?${str}` : '';
  }

  global.BloodApi = {
    getStats: () => request('/stats'),
    listDonors: (params) => request(`/donors${buildQuery(params)}`),
    revealContact: (id) => request(`/donors/${encodeURIComponent(id)}/contact`),
    createDonor: (payload) => request('/donors', { method: 'POST', body: payload }),
    getMyDonor: () => request('/donors/me'),
    updateMyDonor: (payload) => request('/donors/me', { method: 'PUT', body: payload }),
    deleteMyDonor: () => request('/donors/me', { method: 'DELETE' }),
    createEmergencyRequest: (payload) => request('/requests', { method: 'POST', body: payload }),
    submitContact: (payload) => request('/contact', { method: 'POST', body: payload }),
    sendOtp: (phone) => request('/auth/send-otp', { method: 'POST', body: { phone } }),
    verifyOtp: (phone, code) => request('/auth/verify-otp', { method: 'POST', body: { phone, code } }),
    register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
    login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    getMe: () => request('/auth/me', { skipAuthRefresh: false }),
    adminListDonors: (params) => request(`/admin/donors${buildQuery(params)}`),
    adminVerifyDonor: (id, isVerified) =>
      request(`/admin/donors/${encodeURIComponent(id)}/verify`, {
        method: 'PATCH',
        body: { isVerified }
      }),
    adminDeleteDonor: (id) =>
      request(`/admin/donors/${encodeURIComponent(id)}`, { method: 'DELETE' }),
    adminListRequests: () => request('/admin/requests'),
    adminUpdateRequestStatus: (id, status) =>
      request(`/admin/requests/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: { status }
      }),
    adminListMessages: () => request('/admin/messages')
  };
})(window);
```

## `public/js/app.js`

```javascript
(function initBloodLinkApp() {
  const VALID_ROUTES = new Set([
    'home',
    'find',
    'register',
    'emergency',
    'compatibility',
    'stats',
    'about',
    'auth',
    'profile',
    'admin'
  ]);

  const COMPATIBILITY_DATA = {
    'O-': {
      receive: ['O-'],
      donate: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
      fact: 'O- is the universal red blood cell donor, essential for trauma emergencies.'
    },
    'O+': {
      receive: ['O+', 'O-'],
      donate: ['O+', 'A+', 'B+', 'AB+'],
      fact: 'O+ is the most common blood type in India and can donate to all Rh-positive patients.'
    },
    'A-': {
      receive: ['A-', 'O-'],
      donate: ['A-', 'A+', 'AB-', 'AB+'],
      fact: 'A- red cells can safely help both A and AB blood group recipients.'
    },
    'A+': {
      receive: ['A+', 'A-', 'O+', 'O-'],
      donate: ['A+', 'AB+'],
      fact: 'A+ is one of the most frequently needed blood types in surgical centers.'
    },
    'B-': {
      receive: ['B-', 'O-'],
      donate: ['B-', 'B+', 'AB-', 'AB+'],
      fact: 'B- is relatively rare; maintaining a strong B- donor registry saves lives.'
    },
    'B+': {
      receive: ['B+', 'B-', 'O+', 'O-'],
      donate: ['B+', 'AB+'],
      fact: 'B+ is very common across India and vital for routine transfusions.'
    },
    'AB-': {
      receive: ['AB-', 'A-', 'B-', 'O-'],
      donate: ['AB-', 'AB+'],
      fact: 'AB- is the rarest blood group; AB- plasma is universally compatible.'
    },
    'AB+': {
      receive: ['AB+', 'AB-', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-'],
      donate: ['AB+'],
      fact: 'AB+ is the universal red cell recipient — compatible with every donor group.'
    }
  };

  const state = {
    user: null,
    donorProfile: null,
    findPage: 1,
    findCoords: null,
    donorsCache: [],
    selectedCompatGroup: 'O-',
    otpVerificationToken: null,
    deferredInstallPrompt: null,
    swWaitingWorker: null,
    latestStats: null
  };

  // DOM helpers (all dynamic text uses textContent to prevent XSS)
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = el('div', `toast toast-${type}`, message);
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 4200);
  }

  let modalConfirmHandler = null;
  function openConfirmModal(title, message, onConfirm) {
    const modal = document.getElementById('confirm-modal');
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-message').textContent = message;
    modalConfirmHandler = onConfirm;
    modal.hidden = false;
    document.getElementById('modal-confirm-btn').focus();
  }

  function closeConfirmModal() {
    const modal = document.getElementById('confirm-modal');
    modal.hidden = true;
    modalConfirmHandler = null;
  }

  // Theme management
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = document.getElementById('theme-icon');
    if (icon) {
      icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
  }

  function initTheme() {
    const saved = localStorage.getItem('bloodlink_theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));

    document.getElementById('theme-toggle').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      localStorage.setItem('bloodlink_theme', next);
      applyTheme(next);
    });
  }

  // Auth navigation state
  function updateAuthUI() {
    const authItem = document.getElementById('nav-auth-item');
    const profileItem = document.getElementById('nav-profile-item');
    const adminItem = document.getElementById('nav-admin-item');
    const isLoggedIn = Boolean(state.user);

    authItem.hidden = isLoggedIn;
    profileItem.hidden = !isLoggedIn;
    adminItem.hidden = !(state.user && state.user.role === 'admin');

    // Register form adjustments
    const pwGroup = document.getElementById('reg-password-group');
    const alreadyBanner = document.getElementById('register-already-exists');
    const regForm = document.getElementById('register-donor-form');

    if (pwGroup) pwGroup.hidden = isLoggedIn;
    if (alreadyBanner && regForm) {
      const hasProfile = Boolean(state.donorProfile);
      alreadyBanner.hidden = !hasProfile;
      regForm.hidden = hasProfile;
    }

    if (isLoggedIn) {
      const nameInput = document.getElementById('reg-name');
      const phoneInput = document.getElementById('reg-phone');
      if (nameInput && !nameInput.value) nameInput.value = state.user.name || '';
      if (phoneInput && !phoneInput.value) phoneInput.value = state.user.phone || '';
    }
  }

  async function hydrateSession() {
    try {
      const res = await window.BloodApi.getMe();
      state.user = res.user;
      state.donorProfile = res.donor || null;
    } catch (_err) {
      state.user = null;
      state.donorProfile = null;
    }
    updateAuthUI();
  }

  // Routing
  function getRouteFromHash() {
    const raw = (window.location.hash || '#home').replace(/^#\/?/, '').split('?')[0].toLowerCase();
    return raw || 'home';
  }

  function navigateTo(route) {
    const sections = document.querySelectorAll('.page-section');
    const isValid = VALID_ROUTES.has(route);
    const targetRoute = isValid ? route : '404';

    sections.forEach((sec) => {
      sec.hidden = sec.getAttribute('data-route') !== targetRoute;
    });

    document.querySelectorAll('.nav-link').forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-route') === targetRoute);
    });

    // Close mobile menu after navigation
    const nav = document.getElementById('primary-nav');
    const toggle = document.getElementById('menu-toggle');
    if (nav && nav.classList.contains('open')) {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    if (targetRoute === 'home') {
      loadStats();
    } else if (targetRoute === 'find') {
      loadDonors(true);
    } else if (targetRoute === 'stats') {
      loadStats(true);
    } else if (targetRoute === 'profile') {
      renderProfileSection();
    } else if (targetRoute === 'admin') {
      loadAdminPanel();
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  // Stats & Charts
  async function loadStats(drawChart = false) {
    try {
      const stats = await window.BloodApi.getStats();
      state.latestStats = stats;

      const setText = (id, val) => {
        const node = document.getElementById(id);
        if (node) node.textContent = String(val ?? 0);
      };

      setText('home-total-donors', stats.totalDonors);
      setText('home-available-donors', stats.availableDonors);
      setText('home-eligible-donors', stats.eligibleDonors);
      setText('home-open-requests', stats.openRequests);

      setText('stats-total', stats.totalDonors);
      setText('stats-available', stats.availableDonors);
      setText('stats-eligible', stats.eligibleDonors);
      setText('stats-verified', stats.verifiedDonors);

      if (drawChart || getRouteFromHash() === 'stats') {
        renderStatsCharts(stats);
      }
    } catch (_err) {
      // Non-fatal if offline
    }
  }

  function renderStatsCharts(stats) {
    const canvas = document.getElementById('blood-group-chart');
    if (canvas && canvas.getContext) {
      const ctx = canvas.getContext('2d');
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth || 560;
      const height = 280;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      const styles = getComputedStyle(document.documentElement);
      const textColor = styles.getPropertyValue('--text').trim() || '#18181b';
      const mutedColor = styles.getPropertyValue('--text-muted').trim() || '#52525b';
      const primaryColor = styles.getPropertyValue('--primary').trim() || '#c81e1e';
      const borderColor = styles.getPropertyValue('--border').trim() || '#e4e4e7';

      ctx.clearRect(0, 0, width, height);

      const groups = stats.bloodGroups || [];
      const maxVal = Math.max(1, ...groups.map((g) => g.count));
      const padLeft = 36;
      const padBottom = 34;
      const padTop = 24;
      const chartW = width - padLeft - 16;
      const chartH = height - padTop - padBottom;
      const slotW = chartW / Math.max(1, groups.length);
      const barW = Math.min(38, slotW * 0.6);

      ctx.strokeStyle = borderColor;
      ctx.beginPath();
      ctx.moveTo(padLeft, padTop + chartH);
      ctx.lineTo(width - 12, padTop + chartH);
      ctx.stroke();

      ctx.font = '600 12px sans-serif';
      ctx.textAlign = 'center';

      groups.forEach((item, idx) => {
        const barH = (item.count / maxVal) * (chartH - 10);
        const x = padLeft + idx * slotW + (slotW - barW) / 2;
        const y = padTop + chartH - barH;

        ctx.fillStyle = primaryColor;
        ctx.fillRect(x, y, barW, barH);

        ctx.fillStyle = textColor;
        ctx.fillText(String(item.count), x + barW / 2, y - 6);

        ctx.fillStyle = mutedColor;
        ctx.fillText(item.bloodGroup, x + barW / 2, padTop + chartH + 18);
      });
    }

    const citiesContainer = document.getElementById('top-cities-bars');
    if (citiesContainer) {
      citiesContainer.textContent = '';
      const cities = stats.topCities || [];
      if (cities.length === 0) {
        citiesContainer.appendChild(el('p', 'muted-note', 'No city data available yet.'));
        return;
      }
      const maxCityCount = Math.max(1, ...cities.map((c) => c.count));
      cities.forEach((item) => {
        const row = el('div', 'city-bar-row');
        const label = el('div', 'city-bar-label');
        label.appendChild(el('span', '', item.city));
        label.appendChild(el('span', '', `${item.count} donors`));

        const track = el('div', 'city-bar-track');
        const fill = el('div', 'city-bar-fill');
        fill.style.width = `${Math.round((item.count / maxCityCount) * 100)}%`;
        track.appendChild(fill);

        row.appendChild(label);
        row.appendChild(track);
        citiesContainer.appendChild(row);
      });
    }
  }

  // Donor Cards & Find Section
  function buildDonorCard(donor) {
    const card = el('article', 'donor-card');

    const top = el('div', 'donor-card-top');
    const info = el('div');
    info.appendChild(el('h3', 'donor-card-title', donor.name));
    const metaText = `${donor.city}, ${donor.state} • ${donor.age} yrs, ${donor.gender}`;
    info.appendChild(el('p', 'donor-meta', metaText));

    const badge = el('span', 'blood-badge', donor.bloodGroup);
    top.appendChild(info);
    top.appendChild(badge);
    card.appendChild(top);

    const badgesRow = el('div', 'donor-badges');
    if (donor.isVerified) {
      badgesRow.appendChild(el('span', 'badge badge-success', 'Verified'));
    }
    badgesRow.appendChild(
      el(
        'span',
        donor.isAvailable ? 'badge badge-success' : 'badge badge-neutral',
        donor.isAvailable ? 'Available' : 'Unavailable'
      )
    );
    badgesRow.appendChild(
      el(
        'span',
        donor.isEligible ? 'badge badge-success' : 'badge badge-warning',
        donor.isEligible
          ? 'Eligible (90d+)'
          : `Eligible in ${donor.daysUntilEligible}d`
      )
    );
    if (typeof donor.distanceKm === 'number') {
      badgesRow.appendChild(el('span', 'badge badge-neutral', `${donor.distanceKm} km away`));
    }
    card.appendChild(badgesRow);

    const contactRow = el('div', 'donor-contact-row');
    const phoneSpan = el('span', 'phone-display', donor.phone);
    contactRow.appendChild(phoneSpan);

    const renderActionLinks = (rawPhone) => {
      const existingActions = contactRow.querySelectorAll('.contact-action-link');
      existingActions.forEach((n) => n.remove());

      const callLink = el('a', 'btn btn-primary btn-sm contact-action-link', 'Call');
      callLink.href = `tel:+91${rawPhone}`;

      const waLink = el('a', 'btn btn-outline btn-sm contact-action-link', 'WhatsApp');
      const msg = `Hello ${donor.name}, I found your profile on BloodLink India and need ${donor.bloodGroup} blood in ${donor.city}. Are you available to help?`;
      waLink.href = `https://wa.me/91${rawPhone}?text=${encodeURIComponent(msg)}`;
      waLink.target = '_blank';
      waLink.rel = 'noopener noreferrer';

      contactRow.appendChild(callLink);
      contactRow.appendChild(waLink);
    };

    if (!donor.phoneMasked) {
      renderActionLinks(donor.phone);
    } else {
      const revealBtn = el('button', 'btn btn-outline btn-sm', 'Show contact');
      revealBtn.type = 'button';
      revealBtn.addEventListener('click', async () => {
        revealBtn.disabled = true;
        revealBtn.textContent = 'Loading...';
        try {
          const data = await window.BloodApi.revealContact(donor.id);
          phoneSpan.textContent = data.phone;
          revealBtn.remove();
          renderActionLinks(data.phone);
        } catch (err) {
          revealBtn.disabled = false;
          revealBtn.textContent = 'Show contact';
          showToast(err.message, 'error');
        }
      });
      contactRow.appendChild(revealBtn);
    }

    card.appendChild(contactRow);
    return card;
  }

  async function loadDonors(reset = false) {
    if (reset) {
      state.findPage = 1;
      state.donorsCache = [];
    }

    const listEl = document.getElementById('donors-list');
    const skeletonEl = document.getElementById('donors-skeleton');
    const emptyEl = document.getElementById('donors-empty');
    const metaEl = document.getElementById('find-results-meta');
    const paginationEl = document.getElementById('donors-pagination');

    if (reset) {
      listEl.textContent = '';
      skeletonEl.hidden = false;
      emptyEl.hidden = true;
      paginationEl.hidden = true;
    }

    const bloodGroup = document.getElementById('filter-blood-group').value;
    const city = document.getElementById('filter-city').value.trim();
    const radiusKm = document.getElementById('filter-radius').value;
    const sort = document.getElementById('filter-sort').value;
    const available = document.getElementById('filter-available').checked ? 'true' : '';
    const eligible = document.getElementById('filter-eligible').checked ? 'true' : '';

    const params = {
      bloodGroup,
      city,
      available,
      eligible,
      sort,
      page: state.findPage,
      limit: 12
    };

    if (state.findCoords) {
      params.lat = state.findCoords.lat;
      params.lng = state.findCoords.lng;
      if (radiusKm) params.radiusKm = radiusKm;
    } else if (city) {
      const cityCoords = window.BloodGeo.findCityCoords(city);
      if (cityCoords && sort === 'nearest' && radiusKm) {
        params.lat = cityCoords.lat;
        params.lng = cityCoords.lng;
        params.radiusKm = radiusKm;
      }
    }

    try {
      const data = await window.BloodApi.listDonors(params);
      skeletonEl.hidden = true;

      const donors = data.donors || [];
      if (reset) {
        state.donorsCache = donors;
      } else {
        state.donorsCache = state.donorsCache.concat(donors);
      }

      if (state.donorsCache.length === 0) {
        emptyEl.hidden = false;
        metaEl.textContent = '0 donors found matching your filters.';
      } else {
        emptyEl.hidden = true;
        donors.forEach((donor) => {
          listEl.appendChild(buildDonorCard(donor));
        });
        const total = data.pagination ? data.pagination.total : state.donorsCache.length;
        metaEl.textContent = `Showing ${state.donorsCache.length} of ${total} matching donors`;
      }

      paginationEl.hidden = !(data.pagination && data.pagination.hasMore);
    } catch (err) {
      skeletonEl.hidden = true;
      emptyEl.hidden = state.donorsCache.length > 0;
      metaEl.textContent = err.message;
      showToast(err.message, 'error');
    }
  }

  // Emergency matching
  function renderEmergencyMatches(data) {
    const container = document.getElementById('emergency-results');
    container.textContent = '';

    const summary = el('div', 'notice-banner');
    summary.appendChild(
      el(
        'strong',
        '',
        `Request logged for ${data.request.patientName} (${data.request.bloodGroup}) at ${data.request.hospital}, ${data.request.city}. `
      )
    );
    summary.appendChild(
      el(
        'span',
        '',
        `Found ${data.compatibleCount} compatible donors within ${data.radiusKm} km (${data.exactCount} exact ${data.request.bloodGroup} matches).`
      )
    );

    const broadcastText = `URGENT BLOOD NEEDED: ${data.request.unitsNeeded} unit(s) of ${data.request.bloodGroup} blood for ${data.request.patientName} at ${data.request.hospital}, ${data.request.city}. Urgency: ${data.request.urgency.toUpperCase()}. Please contact ${data.request.contactNumber || ''}.`;
    const shareBtn = el('a', 'btn btn-outline btn-sm', 'Share on WhatsApp');
    shareBtn.href = `https://wa.me/?text=${encodeURIComponent(broadcastText)}`;
    shareBtn.target = '_blank';
    shareBtn.rel = 'noopener noreferrer';
    shareBtn.style.marginTop = '0.6rem';
    summary.appendChild(document.createElement('br'));
    summary.appendChild(shareBtn);
    container.appendChild(summary);

    if (!data.matches || data.matches.length === 0) {
      const empty = el('div', 'empty-state');
      empty.appendChild(el('h3', '', 'No nearby donors matched within this radius'));
      empty.appendChild(el('p', '', 'Try increasing the search radius to 100 km or 250 km, or share the WhatsApp alert above.'));
      container.appendChild(empty);
      return;
    }

    data.matches.forEach((m) => {
      const card = el('article', 'donor-card');
      const top = el('div', 'donor-card-top');
      const left = el('div');
      left.appendChild(el('h3', 'donor-card-title', m.name));
      left.appendChild(el('p', 'donor-meta', `${m.city}, ${m.state} • ${m.distanceKm} km away`));
      top.appendChild(left);
      top.appendChild(el('span', 'blood-badge', m.bloodGroup));
      card.appendChild(top);

      const badges = el('div', 'donor-badges');
      badges.appendChild(
        el('span', m.isExactMatch ? 'badge badge-danger' : 'badge badge-success', m.isExactMatch ? 'Exact Match' : 'Compatible Match')
      );
      if (m.isVerified) {
        badges.appendChild(el('span', 'badge badge-success', 'Verified'));
      }
      card.appendChild(badges);

      const actions = el('div', 'donor-contact-row');
      actions.appendChild(el('span', 'phone-display', m.phone));

      const callBtn = el('a', 'btn btn-emergency btn-sm', 'Call Now');
      callBtn.href = `tel:+91${m.phone}`;

      const waMsg = `URGENT: Need ${data.request.bloodGroup} blood at ${data.request.hospital}, ${data.request.city} for ${data.request.patientName}. Can you donate?`;
      const waBtn = el('a', 'btn btn-outline btn-sm', 'WhatsApp');
      waBtn.href = `https://wa.me/91${m.phone}?text=${encodeURIComponent(waMsg)}`;
      waBtn.target = '_blank';
      waBtn.rel = 'noopener noreferrer';

      actions.appendChild(callBtn);
      actions.appendChild(waBtn);
      card.appendChild(actions);
      container.appendChild(card);
    });
  }

  // Compatibility section
  function renderCompatibility(group) {
    state.selectedCompatGroup = group;
    document.querySelectorAll('.compat-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-group') === group);
    });

    const info = COMPATIBILITY_DATA[group];
    const receiveList = document.getElementById('compat-receive-list');
    const donateList = document.getElementById('compat-donate-list');
    const factEl = document.getElementById('compat-fact');

    receiveList.textContent = '';
    donateList.textContent = '';

    info.receive.forEach((g) => receiveList.appendChild(el('span', 'blood-badge', g)));
    info.donate.forEach((g) => donateList.appendChild(el('span', 'blood-badge', g)));
    factEl.textContent = info.fact;
  }

  // Profile section
  function renderProfileSection() {
    const summaryEl = document.getElementById('profile-account-summary');
    const noDonorEl = document.getElementById('profile-no-donor');
    const formEl = document.getElementById('profile-edit-form');

    if (!state.user) {
      window.location.hash = '#auth';
      return;
    }

    summaryEl.textContent = `Signed in as ${state.user.name} (${state.user.phone}) • Role: ${state.user.role}`;

    if (!state.donorProfile) {
      noDonorEl.hidden = false;
      formEl.hidden = true;
      return;
    }

    noDonorEl.hidden = true;
    formEl.hidden = false;

    const d = state.donorProfile;
    document.getElementById('prof-name').value = d.name || '';
    document.getElementById('prof-phone').value = d.phone || '';
    document.getElementById('prof-age').value = d.age || '';
    document.getElementById('prof-gender').value = d.gender || 'Male';
    document.getElementById('prof-blood-group').value = d.bloodGroup || 'O+';
    document.getElementById('prof-city').value = d.city || '';
    document.getElementById('prof-last-donation').value = d.lastDonationDate
      ? new Date(d.lastDonationDate).toISOString().slice(0, 10)
      : '';
    document.getElementById('prof-available').checked = Boolean(d.isAvailable);
    document.getElementById('prof-hide-phone').checked = Boolean(d.hidePhone);

    const badgesEl = document.getElementById('profile-badges');
    badgesEl.textContent = '';
    badgesEl.appendChild(el('span', 'blood-badge', d.bloodGroup));
    badgesEl.appendChild(
      el('span', d.isVerified ? 'badge badge-success' : 'badge badge-neutral', d.isVerified ? 'Verified Donor' : 'Pending Verification')
    );
    const daysSince = d.lastDonationDate
      ? Math.floor((Date.now() - new Date(d.lastDonationDate).getTime()) / (1000 * 60 * 60 * 24))
      : null;
    const isEligible = daysSince === null || daysSince >= 90;
    badgesEl.appendChild(
      el('span', isEligible ? 'badge badge-success' : 'badge badge-warning', isEligible ? 'Eligible to Donate' : `Eligible in ${90 - daysSince} days`)
    );
  }

  // Admin panel
  async function loadAdminPanel() {
    if (!state.user || state.user.role !== 'admin') {
      showToast('Admin privileges required.', 'error');
      window.location.hash = '#home';
      return;
    }

    const donorsPanel = document.getElementById('admin-panel-donors');
    const reqPanel = document.getElementById('admin-panel-requests');
    const msgPanel = document.getElementById('admin-panel-messages');

    donorsPanel.textContent = 'Loading donors...';
    reqPanel.textContent = 'Loading requests...';
    msgPanel.textContent = 'Loading messages...';

    try {
      const [donorsData, reqData, msgData] = await Promise.all([
        window.BloodApi.adminListDonors({ limit: 50 }),
        window.BloodApi.adminListRequests(),
        window.BloodApi.adminListMessages()
      ]);

      // Render Donors Table
      donorsPanel.textContent = '';
      const dWrap = el('div', 'admin-table-wrap');
      const dTable = el('table', 'admin-table');
      const dHead = el('thead');
      const dHeadRow = el('tr');
      ['Name', 'Group', 'City', 'Phone', 'Verified', 'Actions'].forEach((h) => dHeadRow.appendChild(el('th', '', h)));
      dHead.appendChild(dHeadRow);
      dTable.appendChild(dHead);

      const dBody = el('tbody');
      (donorsData.donors || []).forEach((donor) => {
        const tr = el('tr');
        tr.appendChild(el('td', '', donor.name));
        tr.appendChild(el('td', '', donor.bloodGroup));
        tr.appendChild(el('td', '', donor.city));
        tr.appendChild(el('td', '', donor.phone));
        tr.appendChild(el('td', '', donor.isVerified ? 'Yes' : 'No'));

        const actTd = el('td');
        const verifyBtn = el('button', 'btn btn-outline btn-sm', donor.isVerified ? 'Unverify' : 'Verify');
        verifyBtn.type = 'button';
        verifyBtn.addEventListener('click', async () => {
          try {
            await window.BloodApi.adminVerifyDonor(donor.id, !donor.isVerified);
            showToast('Donor verification updated.', 'success');
            loadAdminPanel();
          } catch (err) {
            showToast(err.message, 'error');
          }
        });

        const delBtn = el('button', 'btn btn-danger-outline btn-sm', 'Delete');
        delBtn.type = 'button';
        delBtn.style.marginLeft = '0.4rem';
        delBtn.addEventListener('click', () => {
          openConfirmModal('Delete Donor', `Remove ${donor.name} from the donor registry?`, async () => {
            try {
              await window.BloodApi.adminDeleteDonor(donor.id);
              showToast('Donor deleted.', 'success');
              loadAdminPanel();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
        });

        actTd.appendChild(verifyBtn);
        actTd.appendChild(delBtn);
        tr.appendChild(actTd);
        dBody.appendChild(tr);
      });
      dTable.appendChild(dBody);
      dWrap.appendChild(dTable);
      donorsPanel.appendChild(dWrap);

      // Render Requests Table
      reqPanel.textContent = '';
      const rWrap = el('div', 'admin-table-wrap');
      const rTable = el('table', 'admin-table');
      const rHead = el('thead');
      const rHeadRow = el('tr');
      ['Patient', 'Group', 'Hospital', 'City', 'Urgency', 'Status', 'Action'].forEach((h) => rHeadRow.appendChild(el('th', '', h)));
      rHead.appendChild(rHeadRow);
      rTable.appendChild(rHead);

      const rBody = el('tbody');
      (reqData.requests || []).forEach((reqItem) => {
        const tr = el('tr');
        tr.appendChild(el('td', '', reqItem.patientName));
        tr.appendChild(el('td', '', reqItem.bloodGroup));
        tr.appendChild(el('td', '', reqItem.hospital));
        tr.appendChild(el('td', '', reqItem.city));
        tr.appendChild(el('td', '', reqItem.urgency));
        tr.appendChild(el('td', '', reqItem.status));

        const actTd = el('td');
        if (reqItem.status !== 'fulfilled') {
          const fulfillBtn = el('button', 'btn btn-outline btn-sm', 'Mark Fulfilled');
          fulfillBtn.type = 'button';
          fulfillBtn.addEventListener('click', async () => {
            try {
              await window.BloodApi.adminUpdateRequestStatus(reqItem._id, 'fulfilled');
              showToast('Request marked fulfilled.', 'success');
              loadAdminPanel();
            } catch (err) {
              showToast(err.message, 'error');
            }
          });
          actTd.appendChild(fulfillBtn);
        } else {
          actTd.textContent = 'Completed';
        }
        tr.appendChild(actTd);
        rBody.appendChild(tr);
      });
      rTable.appendChild(rBody);
      rWrap.appendChild(rTable);
      reqPanel.appendChild(rWrap);

      // Render Messages
      msgPanel.textContent = '';
      const mWrap = el('div', 'admin-table-wrap');
      const mTable = el('table', 'admin-table');
      const mHead = el('thead');
      const mHeadRow = el('tr');
      ['Name', 'Email', 'Message', 'Received'].forEach((h) => mHeadRow.appendChild(el('th', '', h)));
      mHead.appendChild(mHeadRow);
      mTable.appendChild(mHead);

      const mBody = el('tbody');
      (msgData.messages || []).forEach((msgItem) => {
        const tr = el('tr');
        tr.appendChild(el('td', '', msgItem.name));
        tr.appendChild(el('td', '', msgItem.email));
        tr.appendChild(el('td', '', msgItem.message));
        tr.appendChild(el('td', '', new Date(msgItem.createdAt).toLocaleDateString()));
        mBody.appendChild(tr);
      });
      mTable.appendChild(mBody);
      mWrap.appendChild(mTable);
      msgPanel.appendChild(mWrap);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // Service Worker & PWA install/offline
  function initPwa() {
    const offlineBanner = document.getElementById('offline-banner');
    const syncOnlineStatus = () => {
      if (offlineBanner) {
        offlineBanner.hidden = navigator.onLine;
      }
    };
    window.addEventListener('online', syncOnlineStatus);
    window.addEventListener('offline', syncOnlineStatus);
    syncOnlineStatus();

    const installBtn = document.getElementById('install-app-btn');
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      state.deferredInstallPrompt = e;
      if (installBtn) installBtn.hidden = false;
    });

    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!state.deferredInstallPrompt) return;
        state.deferredInstallPrompt.prompt();
        await state.deferredInstallPrompt.userChoice;
        state.deferredInstallPrompt = null;
        installBtn.hidden = true;
      });
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((reg) => {
          if (reg.waiting) {
            state.swWaitingWorker = reg.waiting;
            document.getElementById('sw-update-toast').hidden = false;
          }
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                state.swWaitingWorker = newWorker;
                document.getElementById('sw-update-toast').hidden = false;
              }
            });
          });
        })
        .catch(() => {});

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        window.location.reload();
      });
    }

    const updateBtn = document.getElementById('sw-update-btn');
    if (updateBtn) {
      updateBtn.addEventListener('click', () => {
        if (state.swWaitingWorker) {
          state.swWaitingWorker.postMessage({ type: 'SKIP_WAITING' });
        }
      });
    }
  }

  // Event Listeners Wiring
  function bindEvents() {
    // Mobile menu
    const menuToggle = document.getElementById('menu-toggle');
    const primaryNav = document.getElementById('primary-nav');
    menuToggle.addEventListener('click', () => {
      const open = primaryNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
    });

    // FAQ accordion
    document.querySelectorAll('.faq-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!expanded));
        const panel = btn.nextElementSibling;
        if (panel) panel.hidden = expanded;
        const icon = btn.querySelector('.faq-icon');
        if (icon) icon.textContent = expanded ? '+' : '−';
      });
    });

    // Modal handlers
    document.getElementById('modal-cancel-btn').addEventListener('click', closeConfirmModal);
    document.getElementById('modal-confirm-btn').addEventListener('click', async () => {
      const fn = modalConfirmHandler;
      closeConfirmModal();
      if (typeof fn === 'function') await fn();
    });

    // Find donors filters
    document.getElementById('find-filters-form').addEventListener('submit', (e) => {
      e.preventDefault();
      loadDonors(true);
    });

    document.getElementById('filter-reset-btn').addEventListener('click', () => {
      document.getElementById('filter-blood-group').value = '';
      document.getElementById('filter-city').value = '';
      document.getElementById('filter-radius').value = '50';
      document.getElementById('filter-sort').value = 'recent';
      document.getElementById('filter-available').checked = true;
      document.getElementById('filter-eligible').checked = true;
      state.findCoords = null;
      document.getElementById('find-location-status').textContent = '';
      loadDonors(true);
    });

    document.getElementById('find-use-location-btn').addEventListener('click', async () => {
      const statusEl = document.getElementById('find-location-status');
      statusEl.textContent = 'Requesting GPS coordinates...';
      try {
        const coords = await window.BloodGeo.getBrowserLocation();
        state.findCoords = coords;
        document.getElementById('filter-sort').value = 'nearest';
        statusEl.textContent = `Using your live location (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}).`;
        loadDonors(true);
      } catch (err) {
        statusEl.textContent = err.message;
        showToast(err.message, 'error');
      }
    });

    document.getElementById('load-more-donors-btn').addEventListener('click', () => {
      state.findPage += 1;
      loadDonors(false);
    });

    // Register Donor GPS
    document.getElementById('reg-use-gps-btn').addEventListener('click', async () => {
      const statusEl = document.getElementById('reg-gps-status');
      statusEl.textContent = 'Detecting location...';
      try {
        const coords = await window.BloodGeo.getBrowserLocation();
        document.getElementById('reg-lat').value = coords.lat;
        document.getElementById('reg-lng').value = coords.lng;
        statusEl.textContent = `GPS coordinates attached (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}).`;
      } catch (err) {
        statusEl.textContent = err.message;
      }
    });

    // Register Donor Submit
    const lastDonationInput = document.getElementById('reg-last-donation');
    const todayStr = new Date().toISOString().slice(0, 10);
    lastDonationInput.max = todayStr;
    document.getElementById('prof-last-donation').max = todayStr;

    document.getElementById('register-donor-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      document.querySelectorAll('#register-donor-form .field-error').forEach((n) => (n.textContent = ''));

      const name = document.getElementById('reg-name').value.trim();
      const phone = document.getElementById('reg-phone').value.trim();
      const password = document.getElementById('reg-password').value;
      const age = Number(document.getElementById('reg-age').value);
      const gender = document.getElementById('reg-gender').value;
      const bloodGroup = document.getElementById('reg-blood-group').value;
      const city = document.getElementById('reg-city').value.trim();
      const lastDonationDate = document.getElementById('reg-last-donation').value || null;
      const isAvailable = document.getElementById('reg-available').checked;
      const hidePhone = document.getElementById('reg-hide-phone').checked;
      const consent = document.getElementById('reg-consent').checked;

      let valid = true;
      if (name.length < 2) {
        document.getElementById('err-reg-name').textContent = 'Enter at least 2 characters.';
        valid = false;
      }
      if (!/^\d{10}$/.test(phone.replace(/\D/g, '').slice(-10))) {
        document.getElementById('err-reg-phone').textContent = 'Enter a valid 10-digit mobile number.';
        valid = false;
      }
      if (!state.user && password.length < 6) {
        document.getElementById('err-reg-password').textContent = 'Password must be at least 6 characters.';
        valid = false;
      }
      if (!Number.isFinite(age) || age < 18 || age > 65) {
        document.getElementById('err-reg-age').textContent = 'Age must be between 18 and 65.';
        valid = false;
      }
      if (!gender) {
        document.getElementById('err-reg-gender').textContent = 'Select your gender.';
        valid = false;
      }
      if (!bloodGroup) {
        document.getElementById('err-reg-blood-group').textContent = 'Select a blood group.';
        valid = false;
      }
      if (city.length < 2) {
        document.getElementById('err-reg-city').textContent = 'Enter your city.';
        valid = false;
      }
      if (lastDonationDate && new Date(lastDonationDate).getTime() > Date.now()) {
        document.getElementById('err-reg-last-donation').textContent = 'Date cannot be in the future.';
        valid = false;
      }
      if (!consent) {
        document.getElementById('err-reg-consent').textContent = 'Please accept the eligibility consent.';
        valid = false;
      }
      if (!valid) return;

      const submitBtn = document.getElementById('reg-submit-btn');
      submitBtn.disabled = true;

      try {
        if (!state.user) {
          const authRes = await window.BloodApi.register({ name, phone, password });
          state.user = authRes.user;
        }

        const payload = {
          name,
          phone,
          age,
          gender,
          bloodGroup,
          city,
          lastDonationDate,
          isAvailable,
          hidePhone
        };
        const lat = document.getElementById('reg-lat').value;
        const lng = document.getElementById('reg-lng').value;
        if (lat && lng) {
          payload.lat = Number(lat);
          payload.lng = Number(lng);
        }

        const donorRes = await window.BloodApi.createDonor(payload);
        state.donorProfile = donorRes.donor;
        updateAuthUI();
        showToast('Donor profile registered! Thank you for saving lives.', 'success');
        window.location.hash = '#profile';
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        submitBtn.disabled = false;
      }
    });

    // Emergency GPS & submit
    document.getElementById('em-use-gps-btn').addEventListener('click', async () => {
      const statusEl = document.getElementById('em-gps-status');
      statusEl.textContent = 'Getting location...';
      try {
        const coords = await window.BloodGeo.getBrowserLocation();
        document.getElementById('em-lat').value = coords.lat;
        document.getElementById('em-lng').value = coords.lng;
        statusEl.textContent = `GPS coordinates attached (${coords.lat.toFixed(3)}, ${coords.lng.toFixed(3)}).`;
      } catch (err) {
        statusEl.textContent = err.message;
      }
    });

    document.getElementById('emergency-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        patientName: document.getElementById('em-patient').value.trim(),
        bloodGroup: document.getElementById('em-blood-group').value,
        hospital: document.getElementById('em-hospital').value.trim(),
        city: document.getElementById('em-city').value.trim(),
        contactNumber: document.getElementById('em-contact').value.trim(),
        unitsNeeded: Number(document.getElementById('em-units').value) || 1,
        urgency: document.getElementById('em-urgency').value,
        radiusKm: Number(document.getElementById('em-radius').value) || 50
      };
      const lat = document.getElementById('em-lat').value;
      const lng = document.getElementById('em-lng').value;
      if (lat && lng) {
        payload.lat = Number(lat);
        payload.lng = Number(lng);
      }

      try {
        const res = await window.BloodApi.createEmergencyRequest(payload);
        renderEmergencyMatches(res);
        showToast(`Matched ${res.compatibleCount} compatible donors nearby.`, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    // Compatibility
    document.querySelectorAll('.compat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        renderCompatibility(btn.getAttribute('data-group'));
      });
    });

    document.getElementById('compat-find-btn').addEventListener('click', () => {
      const compatible = COMPATIBILITY_DATA[state.selectedCompatGroup].receive;
      // Default to exact or universal O- if selected
      document.getElementById('filter-blood-group').value = compatible[0] || '';
      window.location.hash = '#find';
    });

    // Stats refresh
    document.getElementById('refresh-stats-btn').addEventListener('click', () => loadStats(true));

    // About Contact Form
    document.getElementById('contact-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('contact-name').value.trim(),
        email: document.getElementById('contact-email').value.trim(),
        message: document.getElementById('contact-message').value.trim()
      };
      try {
        const res = await window.BloodApi.submitContact(payload);
        e.target.reset();
        showToast(res.message, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    // Auth Tabs & Forms
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    tabLogin.addEventListener('click', () => {
      tabLogin.classList.add('active');
      tabSignup.classList.remove('active');
      tabLogin.setAttribute('aria-selected', 'true');
      tabSignup.setAttribute('aria-selected', 'false');
      loginForm.hidden = false;
      signupForm.hidden = true;
    });

    tabSignup.addEventListener('click', () => {
      tabSignup.classList.add('active');
      tabLogin.classList.remove('active');
      tabSignup.setAttribute('aria-selected', 'true');
      tabLogin.setAttribute('aria-selected', 'false');
      signupForm.hidden = false;
      loginForm.hidden = true;
    });

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await window.BloodApi.login({
          phone: document.getElementById('login-phone').value.trim(),
          password: document.getElementById('login-password').value
        });
        state.user = res.user;
        state.donorProfile = res.donor || null;
        updateAuthUI();
        showToast(`Welcome back, ${res.user.name}!`, 'success');
        window.location.hash = res.user.role === 'admin' ? '#admin' : '#profile';
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('send-otp-btn').addEventListener('click', async () => {
      const phone = document.getElementById('signup-phone').value.trim();
      try {
        const res = await window.BloodApi.sendOtp(phone);
        document.getElementById('otp-verify-group').hidden = false;
        document.getElementById('otp-status-msg').textContent = res.message;
        showToast('OTP sent! Check server console in dev mode.', 'info');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('verify-otp-btn').addEventListener('click', async () => {
      const phone = document.getElementById('signup-phone').value.trim();
      const code = document.getElementById('signup-otp').value.trim();
      try {
        const res = await window.BloodApi.verifyOtp(phone, code);
        state.otpVerificationToken = res.verificationToken;
        document.getElementById('otp-status-msg').textContent = 'Phone verified!';
        showToast('Phone verified!', 'success');
      } catch (err) {
        document.getElementById('otp-status-msg').textContent = err.message;
        showToast(err.message, 'error');
      }
    });

    signupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await window.BloodApi.register({
          name: document.getElementById('signup-name').value.trim(),
          phone: document.getElementById('signup-phone').value.trim(),
          password: document.getElementById('signup-password').value,
          verificationToken: state.otpVerificationToken || undefined
        });
        state.user = res.user;
        state.donorProfile = null;
        state.otpVerificationToken = null;
        updateAuthUI();
        showToast('Account created! Complete your donor profile next.', 'success');
        window.location.hash = '#register';
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    // Profile Update, Logout & Delete
    document.getElementById('logout-btn').addEventListener('click', async () => {
      try {
        await window.BloodApi.logout();
      } catch (_err) {
        // Clear local state regardless
      }
      state.user = null;
      state.donorProfile = null;
      updateAuthUI();
      showToast('Signed out.', 'info');
      window.location.hash = '#home';
    });

    document.getElementById('profile-edit-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('prof-name').value.trim(),
        phone: document.getElementById('prof-phone').value.trim(),
        age: Number(document.getElementById('prof-age').value),
        gender: document.getElementById('prof-gender').value,
        bloodGroup: document.getElementById('prof-blood-group').value,
        city: document.getElementById('prof-city').value.trim(),
        lastDonationDate: document.getElementById('prof-last-donation').value || null,
        isAvailable: document.getElementById('prof-available').checked,
        hidePhone: document.getElementById('prof-hide-phone').checked
      };
      try {
        const res = await window.BloodApi.updateMyDonor(payload);
        state.donorProfile = res.donor;
        renderProfileSection();
        showToast('Donor profile updated.', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });

    document.getElementById('delete-profile-btn').addEventListener('click', () => {
      openConfirmModal(
        'Delete Donor Profile',
        'This will permanently remove your donor listing from BloodLink. Are you sure?',
        async () => {
          try {
            await window.BloodApi.deleteMyDonor();
            state.donorProfile = null;
            updateAuthUI();
            renderProfileSection();
            showToast('Donor profile deleted.', 'info');
          } catch (err) {
            showToast(err.message, 'error');
          }
        }
      );
    });

    // Admin Tabs
    document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-admin-tab');
        document.querySelectorAll('[data-admin-tab]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        document.getElementById('admin-panel-donors').hidden = tab !== 'donors';
        document.getElementById('admin-panel-requests').hidden = tab !== 'requests';
        document.getElementById('admin-panel-messages').hidden = tab !== 'messages';
      });
    });

    document.getElementById('admin-refresh-btn').addEventListener('click', loadAdminPanel);

    window.addEventListener('hashchange', () => navigateTo(getRouteFromHash()));
  }

  async function bootstrap() {
    initTheme();
    window.BloodGeo.populateCityDatalist(document.getElementById('indian-cities-datalist'));
    renderCompatibility('O-');
    initPwa();
    bindEvents();
    await hydrateSession();
    navigateTo(getRouteFromHash());
  }

  bootstrap();
})();
```

## `public/js/geo.js`

```javascript
(function attachGeoUtils(global) {
  const INDIAN_CITIES = [
    { name: 'Mumbai', state: 'Maharashtra', lat: 19.0760, lng: 72.8777 },
    { name: 'Delhi', state: 'Delhi', lat: 28.6139, lng: 77.2090 },
    { name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
    { name: 'Hyderabad', state: 'Telangana', lat: 17.3850, lng: 78.4867 },
    { name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
    { name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
    { name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
    { name: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
    { name: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
    { name: 'Surat', state: 'Gujarat', lat: 21.1702, lng: 72.8311 },
    { name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
    { name: 'Kanpur', state: 'Uttar Pradesh', lat: 26.4499, lng: 80.3319 },
    { name: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lng: 79.0882 },
    { name: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577 },
    { name: 'Thane', state: 'Maharashtra', lat: 19.2183, lng: 72.9781 },
    { name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2599, lng: 77.4126 },
    { name: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.6868, lng: 83.2185 },
    { name: 'Patna', state: 'Bihar', lat: 25.5941, lng: 85.1376 },
    { name: 'Vadodara', state: 'Gujarat', lat: 22.3072, lng: 73.1812 },
    { name: 'Ghaziabad', state: 'Uttar Pradesh', lat: 28.6692, lng: 77.4538 },
    { name: 'Ludhiana', state: 'Punjab', lat: 30.9010, lng: 75.8573 },
    { name: 'Agra', state: 'Uttar Pradesh', lat: 27.1767, lng: 78.0081 },
    { name: 'Nashik', state: 'Maharashtra', lat: 19.9975, lng: 73.7898 },
    { name: 'Faridabad', state: 'Haryana', lat: 28.4089, lng: 77.3178 },
    { name: 'Meerut', state: 'Uttar Pradesh', lat: 28.9845, lng: 77.7064 },
    { name: 'Rajkot', state: 'Gujarat', lat: 22.3039, lng: 70.8022 },
    { name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lng: 82.9739 },
    { name: 'Srinagar', state: 'Jammu and Kashmir', lat: 34.0837, lng: 74.7973 },
    { name: 'Aurangabad', state: 'Maharashtra', lat: 19.8762, lng: 75.3433 },
    { name: 'Dhanbad', state: 'Jharkhand', lat: 23.7957, lng: 86.4304 },
    { name: 'Amritsar', state: 'Punjab', lat: 31.6340, lng: 74.8723 },
    { name: 'Navi Mumbai', state: 'Maharashtra', lat: 19.0330, lng: 73.0297 },
    { name: 'Prayagraj', state: 'Uttar Pradesh', lat: 25.4358, lng: 81.8463 },
    { name: 'Ranchi', state: 'Jharkhand', lat: 23.3441, lng: 85.3096 },
    { name: 'Howrah', state: 'West Bengal', lat: 22.5958, lng: 88.2636 },
    { name: 'Coimbatore', state: 'Tamil Nadu', lat: 11.0168, lng: 76.9558 },
    { name: 'Jabalpur', state: 'Madhya Pradesh', lat: 23.1815, lng: 79.9864 },
    { name: 'Gwalior', state: 'Madhya Pradesh', lat: 26.2183, lng: 78.1828 },
    { name: 'Vijayawada', state: 'Andhra Pradesh', lat: 16.5062, lng: 80.6480 },
    { name: 'Jodhpur', state: 'Rajasthan', lat: 26.2389, lng: 73.0243 },
    { name: 'Madurai', state: 'Tamil Nadu', lat: 9.9252, lng: 78.1198 },
    { name: 'Raipur', state: 'Chhattisgarh', lat: 21.2514, lng: 81.6296 },
    { name: 'Kota', state: 'Rajasthan', lat: 25.2138, lng: 75.8648 },
    { name: 'Chandigarh', state: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
    { name: 'Guwahati', state: 'Assam', lat: 26.1445, lng: 91.7362 },
    { name: 'Solapur', state: 'Maharashtra', lat: 17.6599, lng: 75.9064 },
    { name: 'Hubballi', state: 'Karnataka', lat: 15.3647, lng: 75.1240 },
    { name: 'Mysuru', state: 'Karnataka', lat: 12.2958, lng: 76.6394 },
    { name: 'Tiruchirappalli', state: 'Tamil Nadu', lat: 10.7905, lng: 78.7047 },
    { name: 'Bareilly', state: 'Uttar Pradesh', lat: 28.3670, lng: 79.4304 },
    { name: 'Aligarh', state: 'Uttar Pradesh', lat: 27.8974, lng: 78.0880 },
    { name: 'Tiruppur', state: 'Tamil Nadu', lat: 11.1085, lng: 77.3411 },
    { name: 'Gurugram', state: 'Haryana', lat: 28.4595, lng: 77.0266 },
    { name: 'Moradabad', state: 'Uttar Pradesh', lat: 28.8386, lng: 78.7733 },
    { name: 'Jalandhar', state: 'Punjab', lat: 31.3260, lng: 75.5762 },
    { name: 'Bhubaneswar', state: 'Odisha', lat: 20.2961, lng: 85.8245 },
    { name: 'Salem', state: 'Tamil Nadu', lat: 11.6643, lng: 78.1460 },
    { name: 'Warangal', state: 'Telangana', lat: 17.9689, lng: 79.5941 },
    { name: 'Thiruvananthapuram', state: 'Kerala', lat: 8.5241, lng: 76.9366 },
    { name: 'Kochi', state: 'Kerala', lat: 9.9312, lng: 76.2673 },
    { name: 'Kozhikode', state: 'Kerala', lat: 11.2588, lng: 75.7804 },
    { name: 'Dehradun', state: 'Uttarakhand', lat: 30.3165, lng: 78.0322 },
    { name: 'Noida', state: 'Uttar Pradesh', lat: 28.5355, lng: 77.3910 },
    { name: 'Jamshedpur', state: 'Jharkhand', lat: 22.8046, lng: 86.2029 },
    { name: 'Udaipur', state: 'Rajasthan', lat: 24.5854, lng: 73.7125 },
    { name: 'Mangaluru', state: 'Karnataka', lat: 12.9141, lng: 74.8560 },
    { name: 'Siliguri', state: 'West Bengal', lat: 26.7271, lng: 88.3953 },
    { name: 'Shimla', state: 'Himachal Pradesh', lat: 31.1048, lng: 77.1734 },
    { name: 'Panaji', state: 'Goa', lat: 15.4909, lng: 73.8278 },
    { name: 'Puducherry', state: 'Puducherry', lat: 11.9416, lng: 79.8083 }
  ];

  function populateCityDatalist(datalistEl) {
    if (!datalistEl) return;
    datalistEl.textContent = '';
    INDIAN_CITIES.forEach((city) => {
      const opt = document.createElement('option');
      opt.value = city.name;
      opt.label = `${city.name}, ${city.state}`;
      datalistEl.appendChild(opt);
    });
  }

  function findCityCoords(cityName) {
    if (!cityName) return null;
    const target = cityName.trim().toLowerCase();
    return INDIAN_CITIES.find((c) => c.name.toLowerCase() === target) || null;
  }

  function getBrowserLocation() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by your browser. Please enter a city manually.'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            lat: Number(pos.coords.latitude.toFixed(6)),
            lng: Number(pos.coords.longitude.toFixed(6))
          });
        },
        (err) => {
          if (err.code === err.PERMISSION_DENIED) {
            reject(new Error('Location permission denied. You can still search by selecting a city.'));
          } else if (err.code === err.TIMEOUT) {
            reject(new Error('Location request timed out. Please try again or pick a city.'));
          } else {
            reject(new Error('Unable to determine your location. Please enter a city manually.'));
          }
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      );
    });
  }

  global.BloodGeo = {
    INDIAN_CITIES,
    populateCityDatalist,
    findCityCoords,
    getBrowserLocation
  };
})(window);
```

## `routes/admin.js`

```javascript
const express = require('express');
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { protect, requireRole } = require('../middleware/auth');
const adminController = require('../controllers/adminController');

const router = express.Router();

router.use(protect, requireRole('admin'));

const verifySchema = z.object({
  isVerified: z.boolean().optional()
});

const statusSchema = z.object({
  status: z.enum(['open', 'fulfilled', 'expired'])
});

router.get('/donors', adminController.adminListDonors);
router.patch('/donors/:id/verify', validate({ body: verifySchema }), adminController.adminVerifyDonor);
router.delete('/donors/:id', adminController.adminDeleteDonor);
router.get('/requests', adminController.adminListRequests);
router.patch('/requests/:id', validate({ body: statusSchema }), adminController.adminUpdateRequestStatus);
router.get('/messages', adminController.adminListMessages);

module.exports = router;
```

## `routes/auth.js`

```javascript
const express = require('express');
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { protect, optionalAuth } = require('../middleware/auth');
const { authLimiter, otpLimiter } = require('../middleware/rateLimit');
const authController = require('../controllers/authController');

const router = express.Router();

const phoneField = z.string().trim().min(10, 'Phone number must be 10 digits').max(16);

const sendOtpSchema = z.object({
  phone: phoneField
});

const verifyOtpSchema = z.object({
  phone: phoneField,
  code: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code')
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  phone: phoneField,
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  verificationToken: z.string().trim().optional()
});

const loginSchema = z.object({
  phone: phoneField,
  password: z.string().min(1, 'Password is required').max(100)
});

router.post('/send-otp', otpLimiter, validate({ body: sendOtpSchema }), authController.sendOtp);
router.post(
  '/verify-otp',
  otpLimiter,
  optionalAuth,
  validate({ body: verifyOtpSchema }),
  authController.verifyOtpCode
);
router.post('/register', authLimiter, validate({ body: registerSchema }), authController.register);
router.post('/login', authLimiter, validate({ body: loginSchema }), authController.login);
router.post('/refresh', authLimiter, authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', protect, authController.getMe);

module.exports = router;
```

## `routes/contact.js`

```javascript
const express = require('express');
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { contactFormLimiter } = require('../middleware/rateLimit');
const contactController = require('../controllers/contactController');

const router = express.Router();

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please provide a valid email address'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(2000)
});

router.post('/', contactFormLimiter, validate({ body: contactSchema }), contactController.submitContactMessage);

module.exports = router;
```

## `routes/donors.js`

```javascript
const express = require('express');
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { protect, optionalAuth } = require('../middleware/auth');
const { contactRevealLimiter } = require('../middleware/rateLimit');
const { BLOOD_GROUPS } = require('../utils/blood');
const donorController = require('../controllers/donorController');

const router = express.Router();

const bloodGroupEnum = z.enum(BLOOD_GROUPS);
const genderEnum = z.enum(['Male', 'Female', 'Other']);

const pastOrEmptyDate = z
  .union([z.string(), z.date(), z.null()])
  .optional()
  .refine(
    (val) => {
      if (!val || val === '') return true;
      const d = new Date(val);
      return !Number.isNaN(d.getTime()) && d.getTime() <= Date.now();
    },
    { message: 'Last donation date must be valid and cannot be in the future' }
  );

const createDonorSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  age: z.coerce.number().int().min(18, 'Minimum age is 18').max(65, 'Maximum age is 65'),
  gender: genderEnum,
  bloodGroup: bloodGroupEnum,
  phone: z.string().trim().min(10, 'Phone number is required').max(16),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z.string().trim().max(80).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  lastDonationDate: pastOrEmptyDate,
  isAvailable: z.boolean().optional(),
  hidePhone: z.boolean().optional()
});

const updateDonorSchema = createDonorSchema.partial();

const listQuerySchema = z.object({
  bloodGroup: bloodGroupEnum.optional(),
  city: z.string().trim().max(80).optional(),
  available: z.enum(['true', 'false']).optional(),
  eligible: z.enum(['true', 'false']).optional(),
  lat: z.string().optional(),
  lng: z.string().optional(),
  radiusKm: z.string().optional(),
  sort: z.enum(['nearest', 'recent', 'name']).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional()
});

router.get('/', optionalAuth, validate({ query: listQuerySchema }), donorController.listDonors);
router.get('/me', protect, donorController.getMyDonorProfile);
router.post('/', protect, validate({ body: createDonorSchema }), donorController.createDonorProfile);
router.put('/me', protect, validate({ body: updateDonorSchema }), donorController.updateMyDonorProfile);
router.delete('/me', protect, donorController.deleteMyDonorProfile);
router.get('/:id/contact', contactRevealLimiter, donorController.revealDonorContact);
router.get('/:id', optionalAuth, donorController.getDonorById);

module.exports = router;
```

## `routes/requests.js`

```javascript
const express = require('express');
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { emergencyLimiter } = require('../middleware/rateLimit');
const { BLOOD_GROUPS } = require('../utils/blood');
const requestController = require('../controllers/requestController');

const router = express.Router();

const createRequestSchema = z.object({
  patientName: z.string().trim().min(2, 'Patient name is required').max(100),
  bloodGroup: z.enum(BLOOD_GROUPS),
  hospital: z.string().trim().min(2, 'Hospital name is required').max(150),
  city: z.string().trim().min(2, 'City is required').max(80),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  contactNumber: z.string().trim().min(10, 'Contact number is required').max(16),
  unitsNeeded: z.coerce.number().int().min(1).max(20).optional(),
  urgency: z.enum(['critical', 'urgent', 'normal']).optional(),
  radiusKm: z.coerce.number().min(5).max(500).optional()
});

router.get('/', requestController.listPublicRequests);
router.post('/', emergencyLimiter, validate({ body: createRequestSchema }), requestController.createEmergencyRequest);

module.exports = router;
```

## `routes/stats.js`

```javascript
const express = require('express');
const statsController = require('../controllers/statsController');

const router = express.Router();

router.get('/', statsController.getStats);

module.exports = router;
```

## `seed/seed.js`

```javascript
require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Donor = require('../models/Donor');
const { resolveLocation } = require('../utils/cities');
const { normalizePhone } = require('../utils/phone');

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

const SAMPLE_DONORS = [
  { name: 'Aarav Mehta', age: 27, gender: 'Male', bloodGroup: 'O+', phone: '9820111001', city: 'Mumbai', lastDonationDate: daysAgo(120), isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Priya Nair', age: 24, gender: 'Female', bloodGroup: 'A+', phone: '9820111002', city: 'Bengaluru', lastDonationDate: null, isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Rohan Kulkarni', age: 31, gender: 'Male', bloodGroup: 'B+', phone: '9820111003', city: 'Pune', lastDonationDate: daysAgo(150), isAvailable: true, isVerified: true, hidePhone: false },
  { name: 'Ananya Chatterjee', age: 29, gender: 'Female', bloodGroup: 'AB+', phone: '9820111004', city: 'Kolkata', lastDonationDate: daysAgo(95), isAvailable: true, isVerified: false, hidePhone: true },
  { name: 'Vikram Singh', age: 34, gender: 'Male', bloodGroup: 'O-', phone: '9820111005', city: 'Delhi', lastDonationDate: daysAgo(180), isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Kavya Reddy', age: 26, gender: 'Female', bloodGroup: 'B-', phone: '9820111006', city: 'Hyderabad', lastDonationDate: null, isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Siddharth Iyer', age: 28, gender: 'Male', bloodGroup: 'A-', phone: '9820111007', city: 'Chennai', lastDonationDate: daysAgo(110), isAvailable: true, isVerified: true, hidePhone: false },
  { name: 'Neha Patel', age: 23, gender: 'Female', bloodGroup: 'O+', phone: '9820111008', city: 'Ahmedabad', lastDonationDate: daysAgo(40), isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Arjun Verma', age: 36, gender: 'Male', bloodGroup: 'AB-', phone: '9820111009', city: 'Jaipur', lastDonationDate: daysAgo(210), isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Meera Krishnan', age: 30, gender: 'Female', bloodGroup: 'O+', phone: '9820111010', city: 'Kochi', lastDonationDate: daysAgo(105), isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Karan Malhotra', age: 25, gender: 'Male', bloodGroup: 'A+', phone: '9820111011', city: 'Chandigarh', lastDonationDate: null, isAvailable: true, isVerified: false, hidePhone: true },
  { name: 'Sneha Joshi', age: 32, gender: 'Female', bloodGroup: 'B+', phone: '9820111012', city: 'Indore', lastDonationDate: daysAgo(130), isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Aditya Tiwari', age: 29, gender: 'Male', bloodGroup: 'O-', phone: '9820111013', city: 'Lucknow', lastDonationDate: daysAgo(92), isAvailable: true, isVerified: true, hidePhone: false },
  { name: 'Divya Deshmukh', age: 27, gender: 'Female', bloodGroup: 'A+', phone: '9820111014', city: 'Nagpur', lastDonationDate: daysAgo(20), isAvailable: false, isVerified: true, hidePhone: true },
  { name: 'Rahul Das', age: 33, gender: 'Male', bloodGroup: 'B+', phone: '9820111015', city: 'Bhubaneswar', lastDonationDate: daysAgo(160), isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Pooja Sharma', age: 28, gender: 'Female', bloodGroup: 'O+', phone: '9820111016', city: 'Bhopal', lastDonationDate: null, isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Nikhil Rao', age: 35, gender: 'Male', bloodGroup: 'AB+', phone: '9820111017', city: 'Visakhapatnam', lastDonationDate: daysAgo(140), isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Ritu Bora', age: 26, gender: 'Female', bloodGroup: 'A-', phone: '9820111018', city: 'Guwahati', lastDonationDate: daysAgo(100), isAvailable: true, isVerified: false, hidePhone: true },
  { name: 'Manish Kumar', age: 38, gender: 'Male', bloodGroup: 'B-', phone: '9820111019', city: 'Patna', lastDonationDate: daysAgo(175), isAvailable: true, isVerified: true, hidePhone: true },
  { name: 'Shruti Desai', age: 25, gender: 'Female', bloodGroup: 'O+', phone: '9820111020', city: 'Surat', lastDonationDate: null, isAvailable: true, isVerified: true, hidePhone: false }
];

async function seed() {
  await connectDB();

  const shouldReset = process.argv.includes('--reset');
  if (shouldReset) {
    await Donor.deleteMany({});
    await User.deleteMany({});
  }

  const adminPhone = normalizePhone(process.env.ADMIN_PHONE || '9000000000');
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const adminName = process.env.ADMIN_NAME || 'System Admin';

  let admin = await User.findOne({ phone: adminPhone });
  if (!admin) {
    admin = await User.create({
      name: adminName,
      phone: adminPhone,
      passwordHash: await bcrypt.hash(adminPassword, 10),
      role: 'admin',
      phoneVerified: true
    });
    console.info(`Seeded admin user (${admin.name}).`);
  } else {
    console.info('Admin user already exists; skipped.');
  }

  const donorPasswordHash = await bcrypt.hash('Donor@12345', 10);
  let createdCount = 0;

  for (const item of SAMPLE_DONORS) {
    const phone = normalizePhone(item.phone);
    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({
        name: item.name,
        phone,
        passwordHash: donorPasswordHash,
        role: 'donor',
        phoneVerified: true
      });
    }

    const existingDonor = await Donor.findOne({ $or: [{ user: user._id }, { phone }] });
    if (!existingDonor) {
      const loc = resolveLocation({ city: item.city });
      await Donor.create({
        user: user._id,
        name: item.name,
        age: item.age,
        gender: item.gender,
        bloodGroup: item.bloodGroup,
        phone,
        city: loc.city,
        state: loc.state,
        location: { type: 'Point', coordinates: loc.coordinates },
        lastDonationDate: item.lastDonationDate,
        isAvailable: item.isAvailable,
        isVerified: item.isVerified,
        hidePhone: item.hidePhone
      });
      createdCount += 1;
    }
  }

  console.info(`Seed complete. Created ${createdCount} new donors (20 total sample donors configured).`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
```

## `tests/api.test.js`

```javascript
process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test_access_secret_at_least_32_characters_long';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret_at_least_32_characters_long';

const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../server');
const User = require('../models/User');
const Donor = require('../models/Donor');
const BloodRequest = require('../models/BloodRequest');
const ContactMessage = require('../models/ContactMessage');
const { clearOtpStore, createOtp } = require('../utils/otp');
const { invalidateStatsCache } = require('../controllers/statsController');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  await Donor.syncIndexes();
  await BloodRequest.syncIndexes();
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Donor.deleteMany({}),
    BloodRequest.deleteMany({}),
    ContactMessage.deleteMany({})
  ]);
  clearOtpStore();
  invalidateStatsCache();
});

describe('Health & Auth API', () => {
  test('GET /health returns { status: "ok" }', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('OTP send & verify enforces max 3 attempts and validates code', async () => {
    const sendRes = await request(app)
      .post('/api/v1/auth/send-otp')
      .send({ phone: '+91 9876543210' });
    expect(sendRes.status).toBe(200);

    // 3 wrong attempts should lock out on the 3rd
    for (let i = 0; i < 2; i += 1) {
      const bad = await request(app)
        .post('/api/v1/auth/verify-otp')
        .send({ phone: '9876543210', code: '000000' });
      expect(bad.status).toBe(400);
      expect(bad.body.attemptsRemaining).toBe(2 - i);
    }
    const thirdBad = await request(app)
      .post('/api/v1/auth/verify-otp')
      .send({ phone: '9876543210', code: '000000' });
    expect(thirdBad.status).toBe(429);

    // Create fresh OTP directly and verify
    const { otp } = createOtp('9876500001');
    const good = await request(app)
      .post('/api/v1/auth/verify-otp')
      .send({ phone: '9876500001', code: otp });
    expect(good.status).toBe(200);
    expect(good.body.verified).toBe(true);
    expect(typeof good.body.verificationToken).toBe('string');
  });

  test('Register, login, refresh, me, and logout set/clear httpOnly cookies', async () => {
    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Aarav Test',
        phone: '+91 98765-43211',
        password: 'Password@123'
      });

    expect(regRes.status).toBe(201);
    expect(regRes.body.user.phone).toBe('9876543211');
    expect(regRes.body.user.role).toBe('donor');
    expect(regRes.headers['set-cookie']).toBeDefined();

    const dupRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Duplicate',
        phone: '9876543211',
        password: 'Password@123'
      });
    expect(dupRes.status).toBe(409);

    const agent = request.agent(app);
    const loginRes = await agent
      .post('/api/v1/auth/login')
      .send({ phone: '9876543211', password: 'Password@123' });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.phone).toBe('9876543211');

    const meRes = await agent.get('/api/v1/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.name).toBe('Aarav Test');

    const refreshRes = await agent.post('/api/v1/auth/refresh');
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.ok).toBe(true);

    const logoutRes = await agent.post('/api/v1/auth/logout');
    expect(logoutRes.status).toBe(200);

    const afterLogoutMe = await agent.get('/api/v1/auth/me');
    expect(afterLogoutMe.status).toBe(401);
  });
});

describe('Donors, Eligibility, GeoSearch & Contact Reveal', () => {
  test('Donor profile creation, masking, 90-day eligibility, geoNear sorting, and update/delete', async () => {
    const agent1 = request.agent(app);
    await agent1.post('/api/v1/auth/register').send({
      name: 'Bengaluru Donor',
      phone: '9811111111',
      password: 'Password@123'
    });

    // Reject future lastDonationDate
    const futureDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const badDonor = await agent1.post('/api/v1/donors').send({
      name: 'Bengaluru Donor',
      age: 28,
      gender: 'Male',
      bloodGroup: 'O+',
      phone: '9811111111',
      city: 'Bangalore',
      lastDonationDate: futureDate
    });
    expect(badDonor.status).toBe(400);

    // Valid eligible donor (last donation 120 days ago)
    const eligibleDate = new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString();
    const createRes = await agent1.post('/api/v1/donors').send({
      name: 'Bengaluru Donor',
      age: 28,
      gender: 'Male',
      bloodGroup: 'O+',
      phone: '9811111111',
      city: 'Bangalore',
      lastDonationDate: eligibleDate,
      hidePhone: true
    });
    expect(createRes.status).toBe(201);
    expect(createRes.body.donor.city).toBe('Bengaluru');
    expect(createRes.body.donor.isEligible).toBe(true);

    // Second profile for same user should fail (409)
    const secondProfile = await agent1.post('/api/v1/donors').send({
      name: 'Another',
      age: 28,
      gender: 'Male',
      bloodGroup: 'O+',
      phone: '9811111999',
      city: 'Mumbai'
    });
    expect(secondProfile.status).toBe(409);

    // Add a second donor in Mumbai (ineligible: donated 15 days ago, hidePhone: false)
    const agent2 = request.agent(app);
    await agent2.post('/api/v1/auth/register').send({
      name: 'Mumbai Donor',
      phone: '9822222222',
      password: 'Password@123'
    });
    const recentDonation = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString();
    await agent2.post('/api/v1/donors').send({
      name: 'Mumbai Donor',
      age: 30,
      gender: 'Female',
      bloodGroup: 'A+',
      phone: '9822222222',
      city: 'Mumbai',
      lastDonationDate: recentDonation,
      hidePhone: false
    });

    // Unauthenticated list: hidePhone:true is masked, hidePhone:false is visible
    const publicList = await request(app).get('/api/v1/donors');
    expect(publicList.status).toBe(200);
    expect(publicList.body.donors).toHaveLength(2);
    const blr = publicList.body.donors.find((d) => d.city === 'Bengaluru');
    const bom = publicList.body.donors.find((d) => d.city === 'Mumbai');
    expect(blr.phone).toBe('******1111');
    expect(blr.phoneMasked).toBe(true);
    expect(bom.phone).toBe('9822222222');
    expect(bom.isEligible).toBe(false);

    // Authenticated list shows full phone
    const authList = await agent1.get('/api/v1/donors');
    expect(authList.status).toBe(200);
    const authBlr = authList.body.donors.find((d) => d.city === 'Bengaluru');
    expect(authBlr.phone).toBe('9811111111');

    // GeoNear sort near Bengaluru (12.9716, 77.5946)
    const geoRes = await request(app).get(
      '/api/v1/donors?lat=12.9716&lng=77.5946&sort=nearest&eligible=true'
    );
    expect(geoRes.status).toBe(200);
    expect(geoRes.body.donors).toHaveLength(1);
    expect(geoRes.body.donors[0].city).toBe('Bengaluru');
    expect(geoRes.body.donors[0].distanceKm).toBe(0);

    // Contact reveal endpoint
    const revealRes = await request(app).get(`/api/v1/donors/${blr.id}/contact`);
    expect(revealRes.status).toBe(200);
    expect(revealRes.body.phone).toBe('9811111111');

    // Update & hard-delete own donor profile
    const updateRes = await agent1.put('/api/v1/donors/me').send({ isAvailable: false });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.donor.isAvailable).toBe(false);

    const delRes = await agent1.delete('/api/v1/donors/me');
    expect(delRes.status).toBe(200);
    const afterDel = await agent1.get('/api/v1/donors/me');
    expect(afterDel.status).toBe(404);
  });
});

describe('Emergency Requests, Stats, Contact & Admin RBAC', () => {
  test('POST /api/v1/requests returns matching eligible donors sorted by distance', async () => {
    const user = await User.create({
      name: 'Universal Donor',
      phone: '9833333333',
      passwordHash: await bcrypt.hash('Pass@123', 10),
      role: 'donor'
    });
    await Donor.create({
      user: user._id,
      name: 'Universal Donor',
      age: 26,
      gender: 'Male',
      bloodGroup: 'O-',
      phone: '9833333333',
      city: 'Delhi',
      state: 'Delhi',
      location: { type: 'Point', coordinates: [77.209, 28.6139] },
      isAvailable: true,
      lastDonationDate: null
    });

    const reqRes = await request(app).post('/api/v1/requests').send({
      patientName: 'Suresh Nair',
      bloodGroup: 'A+',
      hospital: 'AIIMS Delhi',
      city: 'Delhi',
      contactNumber: '9844444444',
      unitsNeeded: 2,
      urgency: 'critical'
    });

    expect(reqRes.status).toBe(201);
    expect(reqRes.body.matches).toHaveLength(1);
    expect(reqRes.body.matches[0].bloodGroup).toBe('O-');
    expect(reqRes.body.matches[0].isExactMatch).toBe(false);
    expect(reqRes.body.matches[0].distanceKm).toBe(0);
  });

  test('GET /api/v1/stats and POST /api/v1/contact work as expected', async () => {
    const contactRes = await request(app).post('/api/v1/contact').send({
      name: 'Anita',
      email: 'anita@example.com',
      message: 'We would like to organize a voluntary blood donation camp.'
    });
    expect(contactRes.status).toBe(201);

    const statsRes = await request(app).get('/api/v1/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.totalDonors).toBe(0);
    expect(Array.isArray(statsRes.body.bloodGroups)).toBe(true);
    expect(statsRes.body.bloodGroups).toHaveLength(8);
  });

  test('Admin routes enforce admin role and allow verify/delete/messages', async () => {
    const donorAgent = request.agent(app);
    await donorAgent.post('/api/v1/auth/register').send({
      name: 'Normal Donor',
      phone: '9855555555',
      password: 'Password@123'
    });
    const createdDonor = await donorAgent.post('/api/v1/donors').send({
      name: 'Normal Donor',
      age: 29,
      gender: 'Male',
      bloodGroup: 'B+',
      phone: '9855555555',
      city: 'Chennai'
    });

    // Non-admin blocked
    const forbidden = await donorAgent.get('/api/v1/admin/donors');
    expect(forbidden.status).toBe(403);

    // Create admin directly in DB and log in
    await User.create({
      name: 'Admin User',
      phone: '9000000000',
      passwordHash: await bcrypt.hash('Admin@12345', 10),
      role: 'admin',
      phoneVerified: true
    });

    const adminAgent = request.agent(app);
    await adminAgent.post('/api/v1/auth/login').send({
      phone: '9000000000',
      password: 'Admin@12345'
    });

    const listRes = await adminAgent.get('/api/v1/admin/donors');
    expect(listRes.status).toBe(200);
    expect(listRes.body.donors).toHaveLength(1);

    const donorId = createdDonor.body.donor.id;
    const verifyRes = await adminAgent
      .patch(`/api/v1/admin/donors/${donorId}/verify`)
      .send({ isVerified: true });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.donor.isVerified).toBe(true);

    const delRes = await adminAgent.delete(`/api/v1/admin/donors/${donorId}`);
    expect(delRes.status).toBe(200);
  });
});
```

## `utils/blood.js`

```javascript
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
```

## `utils/cities.js`

```javascript
/**
 * Built-in lookup table of 65+ major Indian cities with state and [lat, lng] coordinates.
 * Includes common aliases (e.g., Bangalore -> Bengaluru, Bombay -> Mumbai).
 */
const INDIAN_CITIES = [
  { name: 'Mumbai', state: 'Maharashtra', lat: 19.0760, lng: 72.8777 },
  { name: 'Delhi', state: 'Delhi', lat: 28.6139, lng: 77.2090 },
  { name: 'New Delhi', state: 'Delhi', lat: 28.6139, lng: 77.2090 },
  { name: 'Bengaluru', state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  { name: 'Hyderabad', state: 'Telangana', lat: 17.3850, lng: 78.4867 },
  { name: 'Ahmedabad', state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
  { name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  { name: 'Kolkata', state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  { name: 'Pune', state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  { name: 'Jaipur', state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  { name: 'Surat', state: 'Gujarat', lat: 21.1702, lng: 72.8311 },
  { name: 'Lucknow', state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462 },
  { name: 'Kanpur', state: 'Uttar Pradesh', lat: 26.4499, lng: 80.3319 },
  { name: 'Nagpur', state: 'Maharashtra', lat: 21.1458, lng: 79.0882 },
  { name: 'Indore', state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577 },
  { name: 'Thane', state: 'Maharashtra', lat: 19.2183, lng: 72.9781 },
  { name: 'Bhopal', state: 'Madhya Pradesh', lat: 23.2599, lng: 77.4126 },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.6868, lng: 83.2185 },
  { name: 'Patna', state: 'Bihar', lat: 25.5941, lng: 85.1376 },
  { name: 'Vadodara', state: 'Gujarat', lat: 22.3072, lng: 73.1812 },
  { name: 'Ghaziabad', state: 'Uttar Pradesh', lat: 28.6692, lng: 77.4538 },
  { name: 'Ludhiana', state: 'Punjab', lat: 30.9010, lng: 75.8573 },
  { name: 'Agra', state: 'Uttar Pradesh', lat: 27.1767, lng: 78.0081 },
  { name: 'Nashik', state: 'Maharashtra', lat: 19.9975, lng: 73.7898 },
  { name: 'Faridabad', state: 'Haryana', lat: 28.4089, lng: 77.3178 },
  { name: 'Meerut', state: 'Uttar Pradesh', lat: 28.9845, lng: 77.7064 },
  { name: 'Rajkot', state: 'Gujarat', lat: 22.3039, lng: 70.8022 },
  { name: 'Varanasi', state: 'Uttar Pradesh', lat: 25.3176, lng: 82.9739 },
  { name: 'Srinagar', state: 'Jammu and Kashmir', lat: 34.0837, lng: 74.7973 },
  { name: 'Aurangabad', state: 'Maharashtra', lat: 19.8762, lng: 75.3433 },
  { name: 'Dhanbad', state: 'Jharkhand', lat: 23.7957, lng: 86.4304 },
  { name: 'Amritsar', state: 'Punjab', lat: 31.6340, lng: 74.8723 },
  { name: 'Navi Mumbai', state: 'Maharashtra', lat: 19.0330, lng: 73.0297 },
  { name: 'Prayagraj', state: 'Uttar Pradesh', lat: 25.4358, lng: 81.8463 },
  { name: 'Ranchi', state: 'Jharkhand', lat: 23.3441, lng: 85.3096 },
  { name: 'Howrah', state: 'West Bengal', lat: 22.5958, lng: 88.2636 },
  { name: 'Coimbatore', state: 'Tamil Nadu', lat: 11.0168, lng: 76.9558 },
  { name: 'Jabalpur', state: 'Madhya Pradesh', lat: 23.1815, lng: 79.9864 },
  { name: 'Gwalior', state: 'Madhya Pradesh', lat: 26.2183, lng: 78.1828 },
  { name: 'Vijayawada', state: 'Andhra Pradesh', lat: 16.5062, lng: 80.6480 },
  { name: 'Jodhpur', state: 'Rajasthan', lat: 26.2389, lng: 73.0243 },
  { name: 'Madurai', state: 'Tamil Nadu', lat: 9.9252, lng: 78.1198 },
  { name: 'Raipur', state: 'Chhattisgarh', lat: 21.2514, lng: 81.6296 },
  { name: 'Kota', state: 'Rajasthan', lat: 25.2138, lng: 75.8648 },
  { name: 'Chandigarh', state: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
  { name: 'Guwahati', state: 'Assam', lat: 26.1445, lng: 91.7362 },
  { name: 'Solapur', state: 'Maharashtra', lat: 17.6599, lng: 75.9064 },
  { name: 'Hubballi', state: 'Karnataka', lat: 15.3647, lng: 75.1240 },
  { name: 'Mysuru', state: 'Karnataka', lat: 12.2958, lng: 76.6394 },
  { name: 'Tiruchirappalli', state: 'Tamil Nadu', lat: 10.7905, lng: 78.7047 },
  { name: 'Bareilly', state: 'Uttar Pradesh', lat: 28.3670, lng: 79.4304 },
  { name: 'Aligarh', state: 'Uttar Pradesh', lat: 27.8974, lng: 78.0880 },
  { name: 'Tiruppur', state: 'Tamil Nadu', lat: 11.1085, lng: 77.3411 },
  { name: 'Gurugram', state: 'Haryana', lat: 28.4595, lng: 77.0266 },
  { name: 'Moradabad', state: 'Uttar Pradesh', lat: 28.8386, lng: 78.7733 },
  { name: 'Jalandhar', state: 'Punjab', lat: 31.3260, lng: 75.5762 },
  { name: 'Bhubaneswar', state: 'Odisha', lat: 20.2961, lng: 85.8245 },
  { name: 'Salem', state: 'Tamil Nadu', lat: 11.6643, lng: 78.1460 },
  { name: 'Warangal', state: 'Telangana', lat: 17.9689, lng: 79.5941 },
  { name: 'Thiruvananthapuram', state: 'Kerala', lat: 8.5241, lng: 76.9366 },
  { name: 'Kochi', state: 'Kerala', lat: 9.9312, lng: 76.2673 },
  { name: 'Kozhikode', state: 'Kerala', lat: 11.2588, lng: 75.7804 },
  { name: 'Dehradun', state: 'Uttarakhand', lat: 30.3165, lng: 78.0322 },
  { name: 'Noida', state: 'Uttar Pradesh', lat: 28.5355, lng: 77.3910 },
  { name: 'Jamshedpur', state: 'Jharkhand', lat: 22.8046, lng: 86.2029 },
  { name: 'Udaipur', state: 'Rajasthan', lat: 24.5854, lng: 73.7125 },
  { name: 'Mangaluru', state: 'Karnataka', lat: 12.9141, lng: 74.8560 },
  { name: 'Siliguri', state: 'West Bengal', lat: 26.7271, lng: 88.3953 },
  { name: 'Shimla', state: 'Himachal Pradesh', lat: 31.1048, lng: 77.1734 },
  { name: 'Panaji', state: 'Goa', lat: 15.4909, lng: 73.8278 },
  { name: 'Puducherry', state: 'Puducherry', lat: 11.9416, lng: 79.8083 }
];

const CITY_ALIASES = {
  bangalore: 'Bengaluru',
  bombay: 'Mumbai',
  calcutta: 'Kolkata',
  madras: 'Chennai',
  gurgaon: 'Gurugram',
  trivandrum: 'Thiruvananthapuram',
  cochin: 'Kochi',
  calicut: 'Kozhikode',
  mysore: 'Mysuru',
  mangalore: 'Mangaluru',
  hubli: 'Hubballi',
  allahabad: 'Prayagraj',
  benares: 'Varanasi',
  poona: 'Pune',
  baroda: 'Vadodara',
  vizag: 'Visakhapatnam',
  trichy: 'Tiruchirappalli',
  pondicherry: 'Puducherry'
};

const CITY_MAP = new Map();
for (const entry of INDIAN_CITIES) {
  CITY_MAP.set(entry.name.toLowerCase(), entry);
}

/**
 * Look up a city entry by name (supports common aliases).
 * @param {string} cityName
 * @returns {{ name: string, state: string, lat: number, lng: number } | null}
 */
function findCity(cityName) {
  if (!cityName || typeof cityName !== 'string') return null;
  const cleaned = cityName.trim().toLowerCase();
  const aliased = CITY_ALIASES[cleaned] || cleaned;
  const direct = CITY_MAP.get(aliased.toLowerCase());
  if (direct) return direct;

  for (const entry of INDIAN_CITIES) {
    if (entry.name.toLowerCase().startsWith(cleaned)) {
      return entry;
    }
  }
  return null;
}

/**
 * Resolve GeoJSON [lng, lat] and normalized city/state using explicit coordinates or fallback city table.
 * @param {{ city?: string, state?: string, lat?: number | string, lng?: number | string }} params
 * @returns {{ coordinates: [number, number], city: string, state: string, source: 'gps' | 'city_table' | 'default' }}
 */
function resolveLocation({ city, state, lat, lng }) {
  const matchedCity = findCity(city);
  const parsedLat = lat !== undefined && lat !== null && lat !== '' ? Number(lat) : NaN;
  const parsedLng = lng !== undefined && lng !== null && lng !== '' ? Number(lng) : NaN;

  const hasValidCoords =
    Number.isFinite(parsedLat) &&
    Number.isFinite(parsedLng) &&
    parsedLat >= -90 &&
    parsedLat <= 90 &&
    parsedLng >= -180 &&
    parsedLng <= 180;

  if (hasValidCoords) {
    return {
      coordinates: [parsedLng, parsedLat],
      city: matchedCity ? matchedCity.name : (city ? city.trim() : 'Unknown'),
      state: (state && state.trim()) || (matchedCity ? matchedCity.state : 'India'),
      source: 'gps'
    };
  }

  if (matchedCity) {
    return {
      coordinates: [matchedCity.lng, matchedCity.lat],
      city: matchedCity.name,
      state: (state && state.trim()) || matchedCity.state,
      source: 'city_table'
    };
  }

  // Fallback to geographic center of India when unknown city & no GPS provided
  return {
    coordinates: [78.9629, 20.5937],
    city: city ? city.trim() : 'India',
    state: (state && state.trim()) || 'India',
    source: 'default'
  };
}

module.exports = {
  INDIAN_CITIES,
  findCity,
  resolveLocation
};
```

## `utils/haversine.js`

```javascript
const EARTH_RADIUS_KM = 6371;

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Compute great-circle distance between two coordinates in kilometers.
 * @param {number} lat1
 * @param {number} lng1
 * @param {number} lat2
 * @param {number} lng2
 * @returns {number}
 */
function haversineDistanceKm(lat1, lng1, lat2, lng2) {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_KM * c * 10) / 10;
}

module.exports = { haversineDistanceKm };
```

## `utils/otp.js`

```javascript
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
```

## `utils/phone.js`

```javascript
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
```

## `utils/sendSms.js`

```javascript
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
```
