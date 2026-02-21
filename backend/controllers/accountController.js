const db = require('../config/db');
const { formatCurrency } = require('../utils/helpers');

async function getAccount(req, res) {
  try {
    const result = await db.query('SELECT * FROM accounts WHERE user_id = $1', [req.user.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const account = result.rows[0];
    res.json({
      account: {
        ...account,
        formatted_balance: formatCurrency(account.balance),
      },
    });
  } catch (err) {
    console.error('Get account error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getBalance(req, res) {
  try {
    const result = await db.query('SELECT balance, account_number, status FROM accounts WHERE user_id = $1', [req.user.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const account = result.rows[0];

    if (account.status === 'frozen') {
      return res.status(403).json({ error: 'Account is frozen. Contact admin.' });
    }

    await db.query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'CHECK_BALANCE', `Balance checked: ${formatCurrency(account.balance)}`, req.ip]
    );

    res.json({
      message: 'Balance retrieved successfully!',
      balance: parseFloat(account.balance),
      formatted_balance: formatCurrency(account.balance),
      account_number: account.account_number,
      status: account.status,
    });
  } catch (err) {
    console.error('Get balance error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { getAccount, getBalance };
