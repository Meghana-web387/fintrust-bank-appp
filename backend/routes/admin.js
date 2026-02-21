const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getAllAccounts,
  getAllTransactions,
  freezeAccount,
  unfreezeAccount,
  deleteAccount,
  getAnalytics,
} = require('../controllers/adminController');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');

router.use(authenticateToken, authorizeAdmin);

router.get('/users', getAllUsers);
router.get('/accounts', getAllAccounts);
router.get('/transactions', getAllTransactions);
router.put('/accounts/:id/freeze', freezeAccount);
router.put('/accounts/:id/unfreeze', unfreezeAccount);
router.delete('/accounts/:id', deleteAccount);
router.get('/analytics', getAnalytics);

module.exports = router;
