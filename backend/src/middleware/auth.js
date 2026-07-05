import jwt from 'jsonwebtoken';
import { unauthorized } from '../utils/response.js';

export function authRequired(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
  if (!token) return unauthorized(res, 'Missing bearer token');
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev');
    req.user = { id: payload.sub, ...payload };
    next();
  } catch (err) {
    return unauthorized(res, 'Invalid or expired token');
  }
}
