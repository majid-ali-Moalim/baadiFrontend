import { ok, created, bad, notFound, serverError } from '../utils/response.js';

// These are stub implementations. Replace with real DB logic.
export async function createPost(req, res) {
  try {
    const { title, description, category, location, status, dateLostOrFound } = req.body || {};
    if (!title || !category || !location || !status) return bad(res, 'Missing required fields');
    const now = new Date().toISOString();
    const post = {
      id: Date.now(),
      title,
      description: description || '',
      category,
      location,
      status,
      dateLostOrFound: dateLostOrFound || now,
      createdAt: now,
      userId: req.user?.id || 1,
      userName: 'mockuser',
      userProfileImage: '',
      isVerified: false,
      isBlueTick: false,
      isGreyTick: false,
      likeCount: 0,
      commentCount: 0,
      requestCount: 0,
      isLikedByCurrentUser: false,
      isRequestedByCurrentUser: false,
      images: [],
    };
    return created(res, 'Post created', post);
  } catch (e) {
    return serverError(res, 'Failed to create post', e);
  }
}

export async function getAllPosts(req, res) {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const data = [];
    return ok(res, 'Posts fetched', { data, page, limit, total: 0 });
  } catch (e) {
    return serverError(res, 'Failed to fetch posts', e);
  }
}

export async function getLostItems(req, res) {
  try {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const data = [];
    return ok(res, 'Lost items fetched', { data, page, limit, total: 0 });
  } catch (e) {
    return serverError(res, 'Failed to fetch lost items', e);
  }
}

export async function getPostsByUser(req, res) {
  try {
    const { username } = req.params;
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const data = [];
    return ok(res, 'User posts fetched', { data, page, limit, total: 0 });
  } catch (e) {
    return serverError(res, 'Failed to fetch user posts', e);
  }
}

export async function getPostById(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) return bad(res, 'Invalid id');
    const post = null; // replace with DB fetch
    if (!post) return notFound(res, 'Post not found');
    return ok(res, 'Post fetched', post);
  } catch (e) {
    return serverError(res, 'Failed to fetch post', e);
  }
}

export async function updatePost(req, res) {
  try {
    const id = Number(req.params.id);
    if (!id) return bad(res, 'Invalid id');
    return ok(res, 'Post updated');
  } catch (e) {
    return serverError(res, 'Failed to update post', e);
  }
}
