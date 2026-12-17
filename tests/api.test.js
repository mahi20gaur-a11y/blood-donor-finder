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
