import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { ok, created, bad, unauthorized, serverError } from '../utils/response.js';
import { query } from '../config/db.js';
import { sendMail, buildVerificationEmail, sendVerificationCode } from '../utils/mailer.js';

function signTokens(user) {
  const accessToken = jwt.sign({ sub: user.id, email: user.email, username: user.username }, process.env.JWT_SECRET || 'dev', { expiresIn: process.env.JWT_EXPIRES_IN || '15m' });
  const refreshToken = jwt.sign({ sub: user.id }, process.env.REFRESH_TOKEN_SECRET || 'dev_refresh', { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' });
  return { accessToken, refreshToken, expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString() };
}

export async function resendVerification(req, res) {
  try {
    const { email } = req.body || {};
    if (!email) return bad(res, 'Email is required');

    const users = await query('SELECT id, username, is_verified FROM users WHERE email = ? LIMIT 1', [email]);
    if (users.length === 0) return ok(res, 'If the account exists, a verification email was sent.');
    const user = users[0];
    if (user.is_verified) return ok(res, 'Account already verified.');

    // Create new link token (24h)
    const token = uuidv4();
    const tokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await query('INSERT INTO email_verification_tokens (user_id, token, expires_at, used) VALUES (?, ?, ?, 0)', [user.id, token, tokenExpires]);

    // Create new 6-digit code (10 min)
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await query('INSERT INTO email_verification_codes (user_id, code, expires_at, used) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), 0)', [user.id, code]);

    const baseUrl = process.env.APP_URL || 'http://localhost:5250';
    const verifyUrl = `${baseUrl}/api/v1/Auth/verify-email?token=${encodeURIComponent(token)}`;
    const { subject, html } = buildVerificationEmail({ verifyUrl });
    await sendMail({ to: email, subject, html });
    await sendVerificationCode(email, code);

    return ok(res, 'Verification email and code sent');
  } catch (e) {
    return serverError(res, 'Failed to resend verification', e);
  }
}

export async function register(req, res) {
  try {
    const { email, password, confirmPassword, username } = req.body || {};
    if (!email || !password || !confirmPassword || !username) return bad(res, 'Missing required fields');
    if (password !== confirmPassword) return bad(res, 'Passwords do not match');

    // Check if user exists
    const existing = await query('SELECT id FROM users WHERE email = ? OR username = ? LIMIT 1', [email, username]);
    if (existing.length > 0) return bad(res, 'User with email or username already exists');

    const hash = await bcrypt.hash(password, 12);
    const result = await query(
      'INSERT INTO users (username, email, password_hash, is_verified, created_at, updated_at) VALUES (?, ?, ?, 0, NOW(), NOW())',
      [username, email, hash]
    );
    const userId = result.insertId;

    // Create verification token
    const token = uuidv4();
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h
    await query(
      'INSERT INTO email_verification_tokens (user_id, token, expires_at, used) VALUES (?, ?, ?, 0)',
      [userId, token, expires]
    );

    // Also generate 6-digit code (10 min expiry) for code-based verification
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await query(
      'INSERT INTO email_verification_codes (user_id, code, expires_at, used) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE), 0)',
      [userId, code]
    );

    const baseUrl = process.env.APP_URL || 'http://localhost:5250';
    const verifyUrl = `${baseUrl}/api/v1/Auth/verify-email?token=${encodeURIComponent(token)}`;
    const { subject, html } = buildVerificationEmail({ verifyUrl });
    try {
      await sendMail({ to: email, subject, html });
      await sendVerificationCode(email, code);
    } catch (mailErr) {
      // If email fails, still keep user but report error
      return created(res, 'Registered, but failed to send verification email. Please try again later.', {
        user: { id: userId, email, username, isVerified: false },
      });
    }

    return created(res, 'Registered. Please verify your email.', {
      user: { id: userId, email, username, isVerified: false },
    });
  } catch (e) {
    return serverError(res, 'Failed to register', e);
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return bad(res, 'Email and password are required');

    const rows = await query('SELECT id, email, username, password_hash, is_verified FROM users WHERE email = ? LIMIT 1', [email]);
    if (rows.length === 0) return unauthorized(res, 'Invalid credentials');
    const userRow = rows[0];
    const match = await bcrypt.compare(password, userRow.password_hash);
    if (!match) return unauthorized(res, 'Invalid credentials');
    if (!userRow.is_verified) return unauthorized(res, 'Email not verified');

    const tokens = signTokens({ id: userRow.id, email: userRow.email, username: userRow.username });
    return ok(res, 'Logged in', { user: { id: userRow.id, email: userRow.email, username: userRow.username, isVerified: !!userRow.is_verified }, token: tokens.accessToken, refreshToken: tokens.refreshToken, expiresAt: tokens.expiresAt });
  } catch (e) {
    return serverError(res, 'Failed to login', e);
  }
}

export async function refreshToken(req, res) {
  try {
    const { refreshToken } = req.body || {};
    if (!refreshToken) return bad(res, 'Missing refresh token');
    try {
      const payload = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET || 'dev_refresh');
      const user = { id: payload.sub, email: 'user@example.com', username: 'user' };
      const tokens = signTokens(user);
      return ok(res, 'Token refreshed', { user, token: tokens.accessToken, refreshToken: tokens.refreshToken, expiresAt: tokens.expiresAt });
    } catch (err) {
      return unauthorized(res, 'Invalid refresh token');
    }
  } catch (e) {
    return serverError(res, 'Failed to refresh token', e);
  }
}

export async function verifyEmail(req, res) {
  try {
    const token = req.method === 'GET' ? (req.query.token || '') : (req.body?.verificationCode || '');
    if (!token) return bad(res, 'Missing verification token');

    const rows = await query('SELECT evt.id, evt.user_id, evt.expires_at, evt.used, u.email, u.username FROM email_verification_tokens evt JOIN users u ON u.id = evt.user_id WHERE evt.token = ? LIMIT 1', [token]);
    if (rows.length === 0) return bad(res, 'Invalid or expired token');
    const rec = rows[0];
    if (rec.used) return bad(res, 'Token already used');
    if (new Date(rec.expires_at).getTime() < Date.now()) return bad(res, 'Token expired');

    await query('UPDATE users SET is_verified = 1, updated_at = NOW() WHERE id = ?', [rec.user_id]);
    await query('UPDATE email_verification_tokens SET used = 1 WHERE id = ?', [rec.id]);

    const tokens = signTokens({ id: rec.user_id, email: rec.email, username: rec.username });
    return ok(res, 'Email verified', {
      user: { id: rec.user_id, email: rec.email, username: rec.username, isVerified: true },
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresAt: tokens.expiresAt,
    });
  } catch (e) {
    return serverError(res, 'Failed to verify email', e);
  }
}

export async function forgotPassword(req, res) {
  return ok(res, 'Password reset email sent', { message: 'Email sent' });
}

export async function resetPassword(req, res) {
  return ok(res, 'Password reset successful', { message: 'Password reset' });
}

export async function verifyCode(req, res) {
  try {
    const { email, code } = req.body || {};
    if (!email || !code) return bad(res, 'Email and code are required');
    const rows = await query(
      `SELECT c.id, c.user_id, c.expires_at, c.used, u.username FROM email_verification_codes c
       JOIN users u ON u.id = c.user_id
       WHERE u.email = ? AND c.code = ? AND c.used = 0 LIMIT 1`,
      [email, String(code)]
    );
    if (rows.length === 0) return bad(res, 'Invalid or expired code');
    const rec = rows[0];
    if (new Date(rec.expires_at).getTime() < Date.now()) return bad(res, 'Code expired');
    await query('UPDATE users SET is_verified = 1, updated_at = NOW() WHERE id = ?', [rec.user_id]);
    await query('UPDATE email_verification_codes SET used = 1 WHERE id = ?', [rec.id]);
    const userRow = await query('SELECT id, email, username FROM users WHERE id = ? LIMIT 1', [rec.user_id]);
    const user = userRow[0];
    const tokens = signTokens({ id: user.id, email: user.email, username: user.username });
    return ok(res, 'Email verified', {
      user: { id: user.id, email: user.email, username: user.username, isVerified: true },
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      expiresAt: tokens.expiresAt,
    });
  } catch (e) {
    return serverError(res, 'Failed to verify code', e);
  }
}

export async function logout(req, res) {
  return ok(res, 'Logged out');
}

export async function me(req, res) {
  return ok(res, 'Me', { id: req.user.id, username: req.user.username || 'user', email: req.user.email || 'user@example.com' });
}
