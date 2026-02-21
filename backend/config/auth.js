require('dotenv').config();

module.exports = {
  jwtSecret: process.env.JWT_SECRET || 'fallback-secret-change-in-production',
  jwtExpiry: '24h',
  saltRounds: 12,
  maxLoginAttempts: 5,
  resetTokenExpiry: 3600000, // 1 hour in ms
  otpExpiry: 300000, // 5 minutes in ms
};
