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
