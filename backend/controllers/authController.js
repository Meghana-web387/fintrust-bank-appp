const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { jwtSecret, jwtExpiry, saltRounds, maxLoginAttempts, resetTokenExpiry } = require('../config/auth');
const { generateAccountNumber, generateResetToken } = require('../utils/helpers');

async function register(req, res) {
  try {
    const { full_name, email, phone, password } = req.body;

    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const password_hash = await bcrypt.hash(password, saltRounds);

    const userResult = await db.query(
      'INSERT INTO users (full_name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [full_name, email, phone || '', password_hash, 'user']
    );
    const user = userResult.rows[0];

    const accountNumber = generateAccountNumber();
    await db.query(
      'INSERT INTO accounts (user_id, account_number, balance) VALUES ($1, $2, $3) RETURNING *',
      [user.id, accountNumber, 500000.00]
    );

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      jwtSecret,
      { expiresIn: jwtExpiry }
    );

    await db.query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [user.id, 'REGISTER', 'New user registered', req.ip]
    );

    res.status(201).json({
      message: 'Account created successfully!',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        account_number: accountNumber,
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = result.rows[0];

    if (user.is_locked) {
      return res.status(423).json({
        error: 'Account is locked due to too many failed attempts. Please reset your password.',
      });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      const attempts = (user.failed_login_attempts || 0) + 1;
      const isLocked = attempts >= maxLoginAttempts;

      await db.query(
        'UPDATE users SET failed_login_attempts = $1, is_locked = $2 WHERE id = $3',
        [attempts, isLocked, user.id]
      );

      if (isLocked) {
        return res.status(423).json({
          error: 'Account locked after 5 failed attempts. Please reset your password.',
        });
      }

      return res.status(401).json({
        error: `Invalid password. ${maxLoginAttempts - attempts} attempts remaining.`,
      });
    }

    if (user.failed_login_attempts > 0) {
      await db.query('UPDATE users SET failed_login_attempts = $1 WHERE id = $2', [0, user.id]);
    }

    const accountResult = await db.query('SELECT * FROM accounts WHERE user_id = $1', [user.id]);
    const account = accountResult.rows[0];

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      jwtSecret,
      { expiresIn: jwtExpiry }
    );

    await db.query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [user.id, 'LOGIN', 'User logged in', req.ip]
    );

    res.json({
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        account_number: account?.account_number,
        balance: account?.balance,
        account_status: account?.status,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
}

async function forgotPassword(req, res) {
  try {
    const { email } = req.body;

    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.json({ message: 'If this email exists, a reset link has been sent.' });
    }

    const user = result.rows[0];
    const resetToken = generateResetToken();
    const expires = new Date(Date.now() + resetTokenExpiry);

    await db.query(
      'UPDATE users SET reset_token = $1, reset_token_expires = $2 WHERE id = $3',
      [resetToken, expires, user.id]
    );

    await db.query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [user.id, 'FORGOT_PASSWORD', 'Password reset requested', req.ip]
    );

    res.json({
      message: 'Password reset link has been generated.',
      resetToken,
      resetUrl: `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`,
    });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function resetPassword(req, res) {
  try {
    const { token, newPassword } = req.body;

    const result = await db.query(
      'SELECT * FROM users WHERE reset_token = $1',
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    const user = result.rows[0];

    if (user.reset_token_expires && new Date(user.reset_token_expires) < new Date()) {
      return res.status(400).json({ error: 'Reset token has expired' });
    }

    const password_hash = await bcrypt.hash(newPassword, saltRounds);

    await db.query(
      'UPDATE users SET password_hash = $1, reset_token = $2, reset_token_expires = $3, is_locked = $4, failed_login_attempts = $5 WHERE id = $6',
      [password_hash, null, null, false, 0, user.id]
    );

    await db.query(
      'INSERT INTO audit_logs (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [user.id, 'RESET_PASSWORD', 'Password was reset', req.ip]
    );

    res.json({ message: 'Password reset successful! You can now login with your new password.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

async function getProfile(req, res) {
  try {
    const result = await db.query('SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = $1', [req.user.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error('Profile error:', err);
    res.status(500).json({ error: 'Server error' });
  }
}

module.exports = { register, login, forgotPassword, resetPassword, getProfile };
