const db = require('../config/db');
const { generateTransactionId, formatCurrency } = require('../utils/helpers');

async function transfer(req, res) {
  try {
    const { receiver_account, amount, description } = req.body;
    const transferAmount = parseFloat(amount);

    const senderResult = await db.query('SELECT * FROM accounts WHERE user_id = $1', [req.user.id]);
    if (senderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Sender account not found' });
    }

    const sender = senderResult.rows[0];

    if (sender.status === 'frozen') {
      return res.status(403).json({ error: 'Your account is frozen. Contact admin.' });
    }

    if (sender.account_number === receiver_account) {
      return res.status(400).json({ error: 'Cannot transfer to your own account' });
    }

    const receiverResult = await db.query('SELECT * FROM accounts WHERE account_number = $1', [receiver_account]);
    if (receiverResult.rows.length === 0) {
      return res.status(404).json({ error: 'Receiver account not found' });
    }

    const receiver = receiverResult.rows[0];

    if (receiver.status === 'frozen') {
      return res.status(403).json({ error: 'Receiver account is frozen' });
    }

    if (parseFloat(sender.balance) < transferAmount) {
      return res.status(400).json({ error: 'Insufficient balance' });
    }

    const transactionId = generateTransactionId();
    const newSenderBalance = parseFloat(sender.balance) - transferAmount;
    const newReceiverBalance = parseFloat(receiver.balance) + transferAmount;

    await db.query('BEGIN', []);

    await db.query('UPDATE accounts SET balance = $1 WHERE account_number = $2', [newSenderBalance, sender.account_number]);
    await db.query('UPDATE accounts SET balance = $1 WHERE account_number = $2', [newReceiverBalance, receiver.account_number]);

    await db.query(
      'INSERT INTO transactions (sender_account, receiver_account, amount, type, transaction_id, description) VALUES ($1, $2, $3, $4, $5, $6)',
      [sender.account_number, receiver_account, transferAmount, 'transfer', transactionId, description || 'Fund Transfer']
    );

    await db.query('COMMIT', []);

    await db.query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [req.user.id, 'TRANSFER', `Transferred ${formatCurrency(transferAmount)} to ${receiver_account}`, req.ip]
    );

    res.json({
      message: 'Transfer successful!',
      transaction: {
        transaction_id: transactionId,
        from: sender.account_number,
        to: receiver_account,
        amount: transferAmount,
        formatted_amount: formatCurrency(transferAmount),
        description: description || 'Fund Transfer',
        date: new Date().toISOString(),
      },
      new_balance: newSenderBalance,
      formatted_balance: formatCurrency(newSenderBalance),
    });
  } catch (err) {
    await db.query('ROLLBACK', []);
    console.error('Transfer error:', err);
    res.status(500).json({ error: 'Transfer failed. Please try again.' });
  }
}

async function getTransactions(req, res) {
  try {
    const accountResult = await db.query('SELECT account_number FROM accounts WHERE user_id = $1', [req.user.id]);
    if (accountResult.rows.length === 0) {
      return res.status(404).json({ error: 'Account not found' });
    }

    const accountNumber = accountResult.rows[0].account_number;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const type = req.query.type;
    const dateFrom = req.query.dateFrom;
    const dateTo = req.query.dateTo;

    let queryText = `SELECT * FROM transactions WHERE (sender_account = $1 OR receiver_account = $1)`;
    const params = [accountNumber];
    let paramCount = 1;

    if (type && type !== 'all') {
      paramCount++;
      if (type === 'debit') {
        queryText += ` AND sender_account = $1`;
      } else if (type === 'credit') {
        queryText += ` AND receiver_account = $1 AND sender_account != $1`;
      }
    }

    queryText += ` ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`;

    const result = await db.query(queryText, params);

    const transactions = result.rows.map(txn => ({
      ...txn,
      formatted_amount: formatCurrency(txn.amount),
      direction: txn.sender_account === accountNumber ? 'debit' : 'credit',
    }));

    res.json({
      transactions,
      page,
      limit,
      total: transactions.length,
    });
  } catch (err) {
    console.error('Get transactions error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { transfer, getTransactions };
