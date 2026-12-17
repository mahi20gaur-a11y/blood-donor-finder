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
