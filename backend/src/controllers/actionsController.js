import { ok, created, bad, serverError } from '../utils/response.js';

export async function toggleLike(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) return bad(res, 'Invalid id');
    const isLiked = Math.random() > 0.5;
    const totalLikes = Math.floor(Math.random() * 100);
    return ok(res, 'Toggled like', { isLiked, totalLikes });
  } catch (e) {
    return serverError(res, 'Failed to toggle like', e);
  }
}

export async function addComment(req, res) {
  try {
    const id = Number(req.params.id);
    const { content } = req.body || {};
    if (!id) return bad(res, 'Invalid id');
    if (!content) return bad(res, 'Content is required');
    const now = new Date().toISOString();
    const comment = { id: Date.now(), content, userId: req.user?.id || 1, userName: 'mockuser', createdAt: now, itemId: id };
    return created(res, 'Comment added', comment);
  } catch (e) {
    return serverError(res, 'Failed to add comment', e);
  }
}

export async function getComments(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) return bad(res, 'Invalid id');
    const comments = [];
    return ok(res, 'Comments fetched', comments);
  } catch (e) {
    return serverError(res, 'Failed to fetch comments', e);
  }
}

export async function requestItem(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) return bad(res, 'Invalid id');
    const requestId = Date.now();
    return ok(res, 'Item requested', { message: 'Request submitted', requestId });
  } catch (e) {
    return serverError(res, 'Failed to request item', e);
  }
}
