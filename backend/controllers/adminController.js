const db = require('../config/db');
const { formatCurrency } = require('../utils/helpers');

async function getAllUsers(req, res) {
  try {
    const result = await db.query(
      'SELECT id, full_name, email, phone, role, is_locked, created_at FROM users ORDER BY created_at DESC'
    );
    res.json({ users: result.rows });
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getAllAccounts(req, res) {
  try {
    const result = await db.query(
      `SELECT a.*, u.full_name, u.email, u.phone FROM accounts a 
       JOIN users u ON a.user_id = u.id ORDER BY a.created_at DESC`
    );
    const accounts = result.rows.map(a => ({
      ...a,
      formatted_balance: formatCurrency(a.balance),
    }));
    res.json({ accounts });
  } catch (err) {
    console.error('Get accounts error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getAllTransactions(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const result = await db.query(
      `SELECT * FROM transactions ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`
    );
    const transactions = result.rows.map(t => ({
      ...t,
      formatted_amount: formatCurrency(t.amount),
    }));
    res.json({ transactions, page, limit });
  } catch (err) {
    console.error('Get transactions error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function freezeAccount(req, res) {
  try {
    const { id } = req.params;
    const result = await db.query(
      'UPDATE accounts SET status = $1 WHERE id = $2 RETURNING *',
      ['frozen', id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Account not found' });
    }

    await db.query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'FREEZE_ACCOUNT', `Froze account ID: ${id}`, req.ip]
    );

    res.json({ message: 'Account frozen successfully', account: result.rows[0] });
  } catch (err) {
    console.error('Freeze error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function unfreezeAccount(req, res) {
  try {
    const { id } = req.params;
    const result = await db.query(
      'UPDATE accounts SET status = $1 WHERE id = $2 RETURNING *',
      ['active', id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Account not found' });
    }

    await db.query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'UNFREEZE_ACCOUNT', `Unfroze account ID: ${id}`, req.ip]
    );

    res.json({ message: 'Account unfrozen successfully', account: result.rows[0] });
  } catch (err) {
    console.error('Unfreeze error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function deleteAccount(req, res) {
  try {
    const { id } = req.params;
    const accountResult = await db.query('SELECT * FROM accounts WHERE id = $1', [id]);
    if (accountResult.rows.length === 0) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const account = accountResult.rows[0];
    await db.query('DELETE FROM accounts WHERE id = $1', [id]);
    await db.query('DELETE FROM users WHERE id = $1', [account.user_id]);

    await db.query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'DELETE_ACCOUNT', `Deleted account ID: ${id}`, req.ip]
    );

    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getAnalytics(req, res) {
  try {
    const usersCount = await db.query('SELECT COUNT(*) FROM users');
    const transactionsCount = await db.query('SELECT COUNT(*) FROM transactions');
    const accountsCount = await db.query('SELECT COUNT(*) FROM accounts');
    const totalBalance = await db.query('SELECT COALESCE(SUM(balance), 0) as total FROM accounts');

    res.json({
      analytics: {
        total_users: parseInt(usersCount.rows[0].count),
        total_transactions: parseInt(transactionsCount.rows[0].count),
        total_accounts: parseInt(accountsCount.rows[0].count),
        total_bank_balance: formatCurrency(totalBalance.rows[0].total || 0),
        total_bank_balance_raw: parseFloat(totalBalance.rows[0].total || 0),
      },
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = {
  getAllUsers,
  getAllAccounts,
  getAllTransactions,
  freezeAccount,
  unfreezeAccount,
  deleteAccount,
  getAnalytics,
};
