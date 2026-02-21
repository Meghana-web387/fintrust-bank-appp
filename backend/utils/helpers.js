const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');

function generateAccountNumber() {
  const prefix = 'FT';
  const random = Math.floor(1000000000 + Math.random() * 9000000000);
  return `${prefix}${random}`;
}

function generateTransactionId() {
  const prefix = 'TXN';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}${timestamp}${random}`;
}

function generateResetToken() {
  return crypto.randomBytes(32).toString('hex');
}

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
}

module.exports = {
  generateAccountNumber,
  generateTransactionId,
  generateResetToken,
  generateOTP,
  formatCurrency,
};
