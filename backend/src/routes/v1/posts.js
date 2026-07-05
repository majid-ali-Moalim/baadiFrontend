import { Router } from 'express';
import * as posts from '../../controllers/postsController.js';
import { authRequired } from '../../middleware/auth.js';

const router = Router();

router.post('/', authRequired, posts.createPost);
router.get('/all', posts.getAllPosts);
router.get('/lost', posts.getLostItems);
router.get('/user/:username', posts.getPostsByUser);
router.get('/:id', posts.getPostById);
router.put('/:id', authRequired, posts.updatePost);

export default router;
