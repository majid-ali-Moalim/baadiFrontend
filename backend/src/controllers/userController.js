import { ok, bad, serverError } from '../utils/response.js';

export async function getUserProfile(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) return bad(res, 'Invalid id');
    const user = {
      id,
      username: `user${id}`,
      email: `user${id}@example.com`,
      isVerified: true,
      firstName: 'First',
      lastName: 'Last',
      profileImageUrl: '',
      lastLoginAt: new Date().toISOString(),
    };
    return ok(res, 'User profile', user);
  } catch (e) {
    return serverError(res, 'Failed to get user profile', e);
  }
}

export async function updateProfile(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) return bad(res, 'Invalid id');
    return ok(res, 'Profile updated');
  } catch (e) {
    return serverError(res, 'Failed to update profile', e);
  }
}

export async function changePassword(req, res) {
  try {
    const id = Number(req.params.id);
    const { currentPassword, newPassword, confirmPassword } = req.body || {};
    if (!id) return bad(res, 'Invalid id');
    if (!currentPassword || !newPassword || !confirmPassword) return bad(res, 'Missing fields');
    if (newPassword !== confirmPassword) return bad(res, 'Passwords do not match');
    return ok(res, 'Password changed');
  } catch (e) {
    return serverError(res, 'Failed to change password', e);
  }
}
