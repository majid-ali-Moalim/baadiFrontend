import { Router } from 'express';
import { authRequired } from '../../middleware/auth.js';
import * as posts from '../../controllers/postsController.js';
import * as actions from '../../controllers/actionsController.js';
import * as user from '../../controllers/userController.js';
import * as reports from '../../controllers/reportsController.js';

const router = Router();

// Posts legacy routes to match frontend usage in src/services/api.ts
router.post('/api/Posts/create', authRequired, posts.createPost);
router.get('/api/Posts/all', posts.getAllPosts);
router.get('/api/Posts/lost', posts.getLostItems);
router.get('/api/Posts/user/:username', posts.getPostsByUser);
router.get('/api/Posts/:id', posts.getPostById);
router.put('/api/Posts/:id', authRequired, posts.updatePost);
router.post('/api/Posts/:id/like', authRequired, actions.toggleLike);
router.post('/api/Posts/:id/request', authRequired, actions.requestItem);
router.get('/api/Posts/:id/comments', actions.getComments);
router.post('/api/Posts/:id/comments', authRequired, actions.addComment);

// User legacy routes
router.get('/User/:id', authRequired, user.getUserProfile);
router.put('/User/update/:id', authRequired, user.updateProfile);
router.put('/User/change-password/:id', authRequired, user.changePassword);

// Reports legacy routes
router.post('/Reports', authRequired, reports.createReport);
router.get('/Reports', authRequired, reports.getReports);
router.get('/Reports/:id', authRequired, reports.getReportById);
router.put('/Reports/:id', authRequired, reports.updateReport);
router.delete('/Reports/:id', authRequired, reports.deleteReport);

export { router };
