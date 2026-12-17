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
