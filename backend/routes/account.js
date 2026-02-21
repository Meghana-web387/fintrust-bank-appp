const express = require('express');
const router = express.Router();
const { getAccount, getBalance } = require('../controllers/accountController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, getAccount);
router.get('/balance', authenticateToken, getBalance);

module.exports = router;
