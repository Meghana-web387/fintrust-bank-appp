const express = require('express');
const router = express.Router();
const { transfer, getTransactions } = require('../controllers/transactionController');
const { authenticateToken } = require('../middleware/auth');
const { transferValidation } = require('../middleware/validation');

router.post('/transfer', authenticateToken, transferValidation, transfer);
router.get('/', authenticateToken, getTransactions);

module.exports = router;
