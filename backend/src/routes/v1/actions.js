import { Router } from 'express';
import * as actions from '../../controllers/actionsController.js';
import { authRequired } from '../../middleware/auth.js';

const router = Router();

router.post('/:id/like', authRequired, actions.toggleLike);
router.post('/:id/request', authRequired, actions.requestItem);
router.get('/:id/comments', actions.getComments);
router.post('/:id/comments', authRequired, actions.addComment);

export default router;
